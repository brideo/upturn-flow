import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { config, resolveConfig, flow } from "../dist/core/contracts.js";
import { secrets } from "../dist/validators/security.js";
test("strict schemas and minimum performance policy", (t) => {
  const root = mkdtempSync(join(tmpdir(), "flow-policy-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const p = join(root, "config.yml");
  const base = {
    schema_version: 1,
    project: { name: "sample", profiles: ["generic"] },
  };
  for (const invalid of [
    { schema_version: 2 },
    { unknown: true },
    { loops: { max_iterations: -1 } },
    { quality: { commands: { test: "echo hi" } } },
  ])
    assert.throws(() => config.parse({ ...base, ...invalid }));
  for (const change of [
    { quality: { lighthouse: { performance: 94 } } },
    { skills: { enable: ["missing"] } },
    { web: { webmcp: { fallback: "button", command: "unknown" } } },
  ]) {
    writeFileSync(p, JSON.stringify({ ...base, ...change }));
    assert.throws(() => resolveConfig(p));
  }
});
test("local secret checker omits key values", (t) => {
  const cwd = process.cwd(),
    dir = mkdtempSync(join(tmpdir(), "flow-check-"));
  t.after(() => {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  });
  process.chdir(dir);
  const dummy = "ghp_" + "x".repeat(40);
  writeFileSync("file", dummy);
  const g = secrets(["file"]);
  assert.equal(g.status, "fail");
  assert(!JSON.stringify(g).includes(dummy));
});
test("retained evidence matches fixture", () =>
  execFileSync(process.execPath, ["scripts/verify-evidence.mjs"]));
