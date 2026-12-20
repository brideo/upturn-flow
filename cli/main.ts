#!/usr/bin/env node
import { projectFlows, resolveFlow } from "../core/presets.js";
import { parseArgs } from "node:util";
import { basename, resolve } from "node:path";
import { existsSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { stringify } from "yaml";
import {
  catalogs,
  checkpoint,
  config,
  discover,
  json,
  read,
  report,
  resolveConfig,
} from "../core/contracts.js";
import { lock, mkdir, safe, abort, redact } from "../core/io.js";
import { lifecycle, tools } from "../core/install.js";
import { drive, start, version } from "../core/engine.js";
import { doctor } from "../core/doctor.js";
const help = `Upturn Flow
init [--dry-run] | doctor | status | list skills|workflows|tools|profiles|loops|gates
install --tool NAME|all | update --version vX.Y.Z | uninstall [--dry-run]
run WORKFLOW [--tool NAME] [--mode assisted|native|cli] [--brief TEXT] [--max-iterations N]
validate [--code] | resume ID | report ID
--config FILE --url LOCAL_URL --path ROUTE --profile IDs --json
--allow-commands permits reviewed argv. --allow-provider permits headless execution.`;
async function main() {
  const opts: Record<string, { type: "string" | "boolean" }> = {};
  for (const k of [
    "tool",
    "mode",
    "brief",
    "max-iterations",
    "config",
    "url",
    "path",
    "profile",
    "version",
  ])
    opts[k] = { type: "string" };
  for (const k of [
    "help",
    "json",
    "dry-run",
    "allow-commands",
    "allow-provider",
    "code",
  ])
    opts[k] = { type: "boolean" };
  if (process.argv.length === 3 && process.argv[2] === "--version")
    return version;
  const {
    values,
    positionals: [cmd, arg, ...more],
  } = parseArgs({ options: opts, allowPositionals: true });
  const o = values as Record<string, any>;
  if (!cmd || o.help) return help;
  if (more.length) throw Error(help);
  const c = catalogs();
  if (cmd === "list") {
    const items = new Map([
      ["tools", tools],
      ["skills", c.skills],
      [
        "workflows",
        [
          ...c.flows.keys(),
          ...(arg === "workflows" ? projectFlows().map((p) => p.name) : []),
        ],
      ],
      ["profiles", [...c.profiles.keys()]],
      ["loops", [...c.loops.keys()]],
      ["gates", [...c.gates.keys()]],
    ]);
    if (!items.has(arg)) throw Error(help);
    return items.get(arg);
  }
  if (
    execFileSync("git", ["rev-parse", "--show-toplevel"], {
      encoding: "utf8",
    }).trim() !== process.cwd()
  )
    throw Error("Run at Git repository root");
  const file = safe(o.config ?? "upturn-flow.yml");
  if (o["dry-run"] && !["init", "install", "uninstall", "update"].includes(cmd))
    throw Error("Dry run for lifecycle only");
  if (cmd === "init") {
    const lockFile = safe(".upturn-flow/lock.json");
    const ignore = safe(".upturn-flow/.gitignore");
    if (
      [lockFile, ignore].includes(file) ||
      file.startsWith(".upturn-flow/flows/") ||
      file.startsWith(".upturn-flow/runs/")
    )
      throw Error("Reserved configuration path");
    const info = discover();
    const cfg = existsSync(file)
      ? resolveConfig(file)
      : config.parse({
          schema_version: 1,
          project: { name: basename(process.cwd()), profiles: info.profiles },
        });
    const presets = projectFlows().map(({ name, workflow, pending }) => ({
      name,
      workflow,
      pending,
    }));
    const hasLock = existsSync(lockFile);
    if (hasLock && !existsSync(file))
      throw Error("Restore missing project config before reinitialising");
    const existing = hasLock ? lifecycle("status", cfg) : undefined;
    const create = [file, ignore, lockFile].filter((p) => !existsSync(p));
    const result = {
      info,
      presets,
      create,
      installedVersion: existing?.lock?.version,
      runnerVersion: version,
      drift: existing?.drift ?? [],
      suggestions: cfg.project.profiles.map((p) => c.profiles.get(p)?.commands),
    };
    if (o["dry-run"]) return { ...result, dryRun: true };
    if (!existsSync(file)) writeFileSync(file, stringify(cfg), { flag: "wx" });
    mkdir(".upturn-flow");
    if (!existsSync(ignore))
      writeFileSync(ignore, "/runs/\n/busy\n", { flag: "wx" });
    return { ...(hasLock ? {} : lifecycle(cmd, cfg)), ...result };
  }
  if (cmd === "report" || cmd === "resume") {
    if (!/^[a-f0-9-]{36}$/.test(arg)) throw Error("Invalid run ID");
    const dir = safe(".upturn-flow/runs/" + arg);
    if (cmd === "report")
      return o.json
        ? report.parse(json(safe(dir + "/report.json")))
        : read(safe(dir + "/report.md"));
    return lock(async () => {
      const r = checkpoint.parse(json(safe(dir + "/manifest.json")));
      if (
        r.id !== arg ||
        ["succeeded", "failed", "cancelled", "exhausted", "blocked"].includes(
          r.state,
        )
      )
        throw Error("Invalid or terminal run");
      const reviewed = resolveConfig(file, o.profile);
      if (reviewed.scope.includes(file)) throw Error("Protected configuration");
      const state = lifecycle("status", reviewed);
      if (
        !("lock" in state) ||
        state.lock.version !== version ||
        state.drift.length
      )
        throw Error("Bundle changed");
      if (r.mode === "cli" && !o["allow-provider"])
        throw Error("Resuming headless work requires --allow-provider");
      reviewed.loops.max_iterations = r.config.loops.max_iterations;
      if (JSON.stringify(reviewed) !== JSON.stringify(r.config))
        throw Error(
          "Checkpoint policy differs from project config. Rebaseline.",
        );
      return drive(r, o);
    });
  }
  const cfg = resolveConfig(file, o.profile);
  if (["status", "doctor", "install", "update", "uninstall"].includes(cmd)) {
    const result = lifecycle(cmd, cfg, o);
    if (cmd !== "doctor") return result;
    return {
      ...result,
      ...(await doctor(cfg)),
      ...discover(),
    };
  }
  if (!["run", "validate"].includes(cmd)) throw Error(help);
  if (cfg.scope.includes(file)) throw Error("Protected configuration");
  if (o.tool && !tools.includes(o.tool)) throw Error("Unknown tool");
  const installed = lifecycle("status", cfg);
  if (
    !("lock" in installed) ||
    installed.lock?.version !== version ||
    installed.drift?.length
  )
    throw Error("Resolve version or drift before running");
  execFileSync("git", ["check-ignore", "-q", ".upturn-flow/runs/test"]);
  return lock(async () => {
    if (cmd === "validate")
      return start(cfg, o.code ? "review-code" : "audit-page", o, true);
    const selected = resolveFlow(arg, o);
    return start(cfg, selected.workflow, selected.options);
  });
}
for (const signal of ["SIGINT", "SIGTERM"])
  process.on(signal, () => abort.abort());
try {
  const out: any = await main();
  if (out?.state && process.argv[2] !== "report")
    process.exitCode =
      (
        { succeeded: 0, failed: 1, exhausted: 3, cancelled: 130 } as Record<
          string,
          number
        >
      )[out.state] ?? 2;
  console.log(
    process.argv.includes("--json")
      ? JSON.stringify(out)
      : typeof out === "string"
        ? out
        : out?.state
          ? out.id + " " + out.state + " — " + out.reason
          : JSON.stringify(out, null, 2),
  );
} catch (e) {
  const message = redact((e as Error).message);
  console.error(
    process.argv.includes("--json")
      ? JSON.stringify({ error: message })
      : message,
  );
  process.exitCode = 2;
}
