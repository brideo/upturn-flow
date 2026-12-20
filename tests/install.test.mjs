import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import {
  mkdtempSync,
  readFileSync,
  writeFileSync,
  mkdirSync,
  existsSync,
  symlinkSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { tools, lifecycle, headless } from "../dist/core/install.js";

const config = { tools, project: { profiles: ["react", "laravel"] } };
const run = (action, opts) => lifecycle(action, config, opts);
const read = (path) => readFileSync(path, "utf8");
function repo(t) {
  const cwd = process.cwd(),
    path = mkdtempSync(join(tmpdir(), "flow-install-"));
  t.after(() => {
    process.chdir(cwd);
    rmSync(path, { recursive: true, force: true });
  });
  process.chdir(path);
  execFileSync("git", ["init", "-q"]);
  writeFileSync("AGENTS.md", "Existing policy");
  run("init");
}
test("dry run, all tools, update and uninstall in dirty repo", (t) => {
  repo(t);
  const lock = read(".upturn-flow/lock.json");
  const preview = run("install", { tool: "all", "dry-run": true });
  assert.equal(read(".upturn-flow/lock.json"), lock);
  assert(!existsSync(".claude"));
  assert.deepEqual(run("install").changes, preview.changes);
  assert(existsSync(".agents/skills/laravel/SKILL.md"));
  assert(!existsSync(".agents/skills/magento/SKILL.md"));
  assert.equal(
    read(".agents/skills/upturn-flow/SKILL.md"),
    read(".github/skills/upturn-flow/SKILL.md"),
  );
  assert.equal(
    JSON.parse(read(".upturn-flow/marketplace/.claude-plugin/marketplace.json"))
      .plugins[0].source,
    "./plugin",
  );
  assert.deepEqual(run("install").changes, []);
  assert.throws(() => run("update", { version: "v9.0.0" }), /matching/);
  assert.deepEqual(run("update", { version: "v0.1.0" }).changes, []);
  const file = ".cursor/rules/upturn-flow.mdc",
    original = read(file);
  writeFileSync(file, "Edited");
  assert.deepEqual(run("status").drift, [file]);
  assert.throws(() => run("uninstall"), /modified/);
  assert.equal(read(file), "Edited");
  writeFileSync(file, original);
  run("uninstall");
  assert(!existsSync(file));
  assert.equal(read("AGENTS.md"), "Existing policy");
  assert.equal(read(".upturn-flow/lock.json"), lock);
});
test("reject unmanaged collisions before writing, including symlink directories", (t) => {
  repo(t);
  mkdirSync(".cursor/rules", { recursive: true });
  writeFileSync(".cursor/rules/upturn-flow.mdc", "user");
  assert.throws(() => run("install"), /conflict/);
  assert.equal(read(".cursor/rules/upturn-flow.mdc"), "user");
  assert(!existsSync(".agents"));
  symlinkSync(process.cwd(), ".agents", "junction");
  assert.throws(() => run("install", { tool: "codex" }), /Unsafe/);
  assert.throws(() => run("install", { tool: "../../escape" }), /Unsupported/);
});
test("only expressly implemented headless invocations", () => {
  assert(headless("codex", true).includes("read-only"));
  assert(headless("codex", false).includes("workspace-write"));
  assert(!headless("claude-code", true).join().includes("Write"));
  assert.throws(() => headless("universal", false), /assisted/);
});

test("upgrade and roll back against an isolated synthetic bundle", async (t) => {
  const { cpSync } = await import("node:fs");
  const { pathToFileURL } = await import("node:url");
  const { createRequire } = await import("node:module");
  const source = process.cwd();
  repo(t);
  run("install", { tool: "codex" });
  const path = ".agents/skills/seo/SKILL.md";
  const current = read(path);
  for (const name of [
    "dist",
    "skills",
    "profiles",
    "loops",
    "workflows",
    "gates",
  ]) {
    cpSync(join(source, name), join("fixture", name), { recursive: true });
  }
  const modules = createRequire(import.meta.url)
    .resolve.paths("zod")
    .find((p) => existsSync(join(p, "zod")));
  symlinkSync(modules, "fixture/node_modules", "junction");
  writeFileSync(
    "fixture/package.json",
    JSON.stringify({ type: "module", version: "0.2.0" }),
  );
  writeFileSync(
    "fixture/skills/seo/SKILL.md",
    current + "\nSynthetic upgrade test\n",
  );
  const upgraded = await import(
    pathToFileURL(join(process.cwd(), "fixture/dist/core/install.js"))
  );
  upgraded.lifecycle("update", config, { version: "v0.2.0", "dry-run": true });
  assert.equal(read(path), current);
  upgraded.lifecycle("update", config, { version: "v0.2.0" });
  assert.match(read(path), /Synthetic upgrade test/);
  run("update", { version: "v0.1.0" });
  assert.equal(read(path), current);
});

test(
  "Claude local marketplace and skills pass vendor manifest checks",
  { skip: process.env.FLOW_VALIDATE_CLAUDE !== "1" },
  (t) => {
    repo(t);
    run("install", { tool: "claude-code" });
    for (const dir of [
      ".upturn-flow/marketplace",
      ".upturn-flow/marketplace/plugin",
      ".claude/skills",
    ]) {
      execFileSync("claude", ["plugin", "validate", dir, "--strict"], {
        encoding: "utf8",
      });
    }
  },
);
