// Requires a warm npm cache. Never use a global link or publish to a registry.
import { execFileSync } from "node:child_process";
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import assert from "node:assert/strict";

const temp = mkdtempSync(join(tmpdir(), "flow-pack-"));
const source = join(temp, "source"),
  consumer = join(temp, "consumer");
const npmArgs = ["--offline", "--no-audit", "--no-fund", "--logs-dir=" + temp];
function exec(cwd, cmd, ...args) {
  return execFileSync(cmd, args, {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "inherit"],
  }).trim();
}
try {
  mkdirSync(source);
  mkdirSync(consumer);
  const pkg = JSON.parse(readFileSync("package.json", "utf8"));
  for (const p of new Set([
    "package.json",
    "package-lock.json",
    "tsconfig.json",
    "README.md",
    "cli",
    "core",
    "validators",
    ...pkg.files,
  ])) {
    if (p !== "dist")
      cpSync(p, join(source, p), {
        recursive: true,
        filter: (path) =>
          !path.includes(".upturn-flow") && !path.includes("node_modules"),
      });
  }
  exec(source, "npm", "ci", "--ignore-scripts", ...npmArgs);
  exec(source, "npm", "run", "build", ...npmArgs);
  // Seed only locked archives into a writable private cache. Avoid changing a shared cache.
  const cache = exec(source, "npm", "config", "get", "cache", ...npmArgs);
  const local = join(temp, "cache");
  for (const entry of Object.values(
    JSON.parse(readFileSync("package-lock.json", "utf8")).packages,
  )) {
    if (!entry.integrity) continue;
    const [algorithm, b64] = entry.integrity.split("-");
    const hex = Buffer.from(b64, "base64").toString("hex");
    const file = join(
      "_cacache/content-v2",
      algorithm,
      hex.slice(0, 2),
      hex.slice(2, 4),
      hex.slice(4),
    );
    if (existsSync(join(cache, file)))
      cpSync(join(cache, file), join(local, file));
  }
  npmArgs.push("--cache=" + local);
  const packed = JSON.parse(
    exec(source, "npm", "pack", "--json", "--ignore-scripts", ...npmArgs),
  );
  const artifact = packed[0] ?? Object.values(packed)[0];
  assert(artifact.files.some((f) => f.path === pkg.bin["upturn-flow"]));
  const lock = JSON.parse(readFileSync("package-lock.json", "utf8"));
  lock.name = "smoke";
  lock.packages[""] = {
    name: "smoke",
    private: true,
    dependencies: pkg.dependencies,
  };
  writeFileSync(join(temp, "package.json"), JSON.stringify(lock.packages[""]));
  writeFileSync(join(temp, "package-lock.json"), JSON.stringify(lock));
  exec(
    temp,
    "npm",
    "install",
    "--ignore-scripts",
    join(source, artifact.filename),
    ...npmArgs,
  );
  exec(consumer, "git", "init", "-q");
  const cli = (...args) =>
    exec(consumer, join(temp, "node_modules/.bin/upturn-flow"), ...args);
  assert(cli("--version").includes(pkg.version));
  cli("init");
  cli("install", "--tool", "codex", "--dry-run");
  const skill = join(consumer, ".agents/skills/seo/SKILL.md");
  assert(!existsSync(skill));
  cli("install", "--tool", "codex");
  assert(existsSync(skill));
  assert(cli("list", "workflows").includes("rebuild-page"));
  cli("status");
  cli("update", "--version", "v" + pkg.version, "--dry-run");
  cli("update", "--version", "v" + pkg.version);
  cli("uninstall");
  assert(!existsSync(skill));
  console.log(
    "Verified clean source copy, offline npm ci/build/pack/install, bin and consumer lifecycle",
    artifact.filename,
    artifact.integrity,
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
