import {
  mkdirSync,
  readFileSync,
  readdirSync,
  lstatSync,
  unlinkSync,
  renameSync,
  writeFileSync,
  linkSync,
  rmdirSync,
} from "node:fs";
import { execFileSync } from "node:child_process";
import { createHash, randomUUID } from "node:crypto";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { catalogs } from "./contracts.js";
import { tools, discover, render } from "../adapters/index.js";
export { tools, headless } from "../adapters/index.js";

const root = fileURLToPath(new URL("../../", import.meta.url));
const version: string = JSON.parse(
  readFileSync(join(root, "package.json"), "utf8"),
).version;
const lockPath = ".upturn-flow/lock.json";
const hash = (value: string) =>
  createHash("sha256").update(value).digest("hex");
const digest = z.string().regex(/^[0-9a-f]{64}$/);
const manifest = z.strictObject({
  schema_version: z.literal(1),
  version: z.string(),
  tag: z.string(),
  cli: z.string(),
  integrity: digest,
  tools: z.array(z.enum(tools)),
  files: z.record(z.string(), digest),
});

function inspect(path: string) {
  let current = "";
  for (const part of path.split("/")) {
    if (!/^[a-zA-Z0-9._-]+$/.test(part) || part === "." || part === "..")
      throw Error("Unsafe path " + path);
    current = current ? current + "/" + part : part;
    const stat = lstatSync(current, { throwIfNoEntry: false });
    if (!stat) return undefined;
    if (
      stat.isSymbolicLink() ||
      (current === path ? !stat.isFile() : !stat.isDirectory())
    )
      throw Error("Unsafe path " + current);
  }
  return readFileSync(path, "utf8");
}

function catalogue() {
  const skills = new Map<string, string>();
  const dir = join(root, "skills");
  for (const file of readdirSync(dir, {
    recursive: true,
    encoding: "utf8",
  }).sort()) {
    const p = join(dir, file);
    const name = file.replaceAll("\\", "/");
    if (!lstatSync(p).isFile() || name.includes("/.") || name.startsWith("."))
      continue;
    if (!/^[a-z0-9-]+\//.test(name))
      throw Error("Unexpected skill file " + name);
    skills.set(name, readFileSync(p, "utf8"));
  }
  if (!skills.size) throw Error("Missing skill bundle");
  skills.set(
    "upturn-flow/SKILL.md",
    "---\nname: upturn-flow\ndescription: Start or resume Upturn Flow engineering workflows for page builds, audits, reviews and fixes.\n---\n" +
      render("universal", new Map(), version)[".upturn-flow/INSTRUCTIONS.md"],
  );
  return skills;
}

type Change = { path: string; before?: string; after?: string };
function replace({ path, before, after }: Change) {
  if (inspect(path) !== before) throw Error("Concurrent change " + path);
  if (after === undefined) return unlinkSync(path);
  const tmp = path + "." + randomUUID();
  writeFileSync(tmp, after, { flag: "wx" });
  try {
    if (before === undefined) linkSync(tmp, path);
    else renameSync(tmp, path);
  } finally {
    if (lstatSync(tmp, { throwIfNoEntry: false })) unlinkSync(tmp);
  }
}

function commit(changes: Change[]) {
  const done: Change[] = [];
  const directories: string[] = [];
  try {
    for (const c of changes) {
      const dir = dirname(c.path);
      if (mkdirSync(dir, { recursive: true })) directories.unshift(dir);
      replace(c);
      done.unshift(c);
    }
  } catch (error) {
    const failures: unknown[] = [error];
    for (const { path, before, after } of done) {
      try {
        replace({ path, before: after, after: before });
      } catch (e) {
        failures.push(e);
      }
    }
    for (const dir of directories) {
      try {
        rmdirSync(dir);
      } catch {
        /* preserve nonempty */
      }
    }
    if (failures.length > 1)
      throw new AggregateError(
        failures,
        "Rollback incomplete. Inspect managed paths.",
      );
    throw error;
  }
}

export function lifecycle(
  action: string,
  config: {
    tools: string[];
    project: { profiles: string[] };
    skills?: { enable: string[] };
  },
  options: { tool?: string; version?: string; "dry-run"?: boolean } = {},
) {
  if (
    resolve(
      execFileSync("git", ["rev-parse", "--show-toplevel"], {
        encoding: "utf8",
      }).trim(),
    ) !== process.cwd()
  )
    throw Error("Run at Git root");
  const previous = inspect(lockPath);
  if (previous === undefined && action !== "init")
    throw Error("Missing bundle lock. Run init first.");
  const empty = {
    schema_version: 1,
    version,
    cli: version,
    tag: "v" + version,
    integrity: hash("{}"),
    tools: [],
    files: {},
  };
  const lock = manifest.parse(
    previous === undefined ? empty : JSON.parse(previous),
  );
  if (hash(JSON.stringify(lock.files)) !== lock.integrity)
    throw Error("Invalid bundle integrity");
  const skills = catalogue();
  const profiles = [...catalogs().profiles.values()];
  const stack = new Set(profiles.flatMap((p) => p.skills));
  const enabled = new Set([
    ...profiles
      .filter((p) => config.project.profiles.includes(p.id))
      .flatMap((p) => p.skills),
    ...(config.skills?.enable ?? []),
  ]);
  const applicable = new Map(
    [...skills].filter(([path]) => {
      const id = path.split("/")[0];
      return !stack.has(id) || enabled.has(id);
    }),
  );
  const filesFor = (ids: string[], source = skills) => {
    const files: Record<string, string> = {};
    for (const id of ids) {
      if (!tools.includes(id)) throw Error("Unsupported tool " + id);
      Object.assign(files, render(id, source, version));
    }
    return files;
  };
  const known = filesFor(lock.tools);
  const drift: string[] = [];
  for (const [path, expected] of Object.entries(lock.files)) {
    if (!Object.hasOwn(known, path))
      throw Error(
        "Unknown managed path " + path + ". Remove with original CLI.",
      );
    const actual = inspect(path);
    if (actual === undefined || hash(actual) !== expected) drift.push(path);
  }
  if (action === "doctor" || action === "status")
    return { lock, drift, ...discover(action === "doctor") };
  if (!["init", "install", "update", "uninstall"].includes(action))
    throw Error("Unknown lifecycle action");
  if (action === "init" && previous !== undefined)
    throw Error("Already initialized");
  if (drift.length)
    throw Error(
      "Managed files modified or missing. Resolve before proceeding: " +
        drift.join(", "),
    );
  if (action === "update") {
    if (options.version?.replace(/^v/, "") !== version)
      throw Error("Use the verified CLI matching the requested bundle version");
  } else if (lock.version !== version)
    throw Error("Version mismatch. Use matching CLI or update.");
  const selected =
    options.tool && options.tool !== "all" ? [options.tool] : config.tools;
  if (action === "install" && !selected.length)
    throw Error("Select tools explicitly in config or via --tool");
  const ids =
    action === "uninstall"
      ? []
      : [
          ...new Set([
            ...lock.tools,
            ...(action === "install" ? selected : []),
          ]),
        ].sort();
  const next = filesFor(ids, applicable);
  const files = Object.fromEntries(
    Object.keys(next)
      .sort()
      .map((p) => [p, hash(next[p])]),
  );
  const updated = {
    ...empty,
    tools: ids,
    files,
    integrity: hash(JSON.stringify(files)),
  };
  const changes: Change[] = [];
  for (const path of new Set([
    ...Object.keys(lock.files),
    ...Object.keys(next),
  ])) {
    const before = inspect(path);
    const after = next[path];
    if (before !== undefined && !Object.hasOwn(lock.files, path))
      throw Error("Unmanaged file conflict " + path);
    if (before !== after) changes.push({ path, before, after });
  }
  const after = JSON.stringify(updated, null, 2) + "\n";
  if (previous !== after)
    changes.push({ path: lockPath, before: previous, after });
  if (!options["dry-run"]) commit(changes);
  return {
    lock: updated,
    drift,
    version,
    tools: ids,
    dryRun: !!options["dry-run"],
    changes: changes.map(({ path, before, after }) => ({
      path,
      action:
        before === undefined
          ? "add"
          : after === undefined
            ? "remove"
            : "replace",
      oldHash: before === undefined ? null : hash(before),
      newHash: after === undefined ? null : hash(after),
    })),
  };
}
