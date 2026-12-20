import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
const bin = resolve("dist/cli/main.js");
function project(t, approval = false) {
  const cwd = mkdtempSync(join(tmpdir(), "flow-cli-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q"], { cwd });
  function cli(code, ...args) {
    const r = spawnSync(process.execPath, [bin, ...args, "--json"], {
      cwd,
      encoding: "utf8",
      timeout: 12000,
    });
    assert.equal(
      r.status,
      code,
      r.stdout ? JSON.parse(r.stdout).reason : r.stderr,
    );
    return JSON.parse(r.stdout || r.stderr);
  }
  const put = (path, body) =>
    writeFileSync(join(cwd, path), JSON.stringify(body));
  const answer = (r, reviews = []) =>
    put(".upturn-flow/runs/" + r.id + "/task-packs/" + r.challenge + ".json", {
      schema_version: 1,
      challenge: r.challenge,
      summary: "controlled integration test",
      reviews,
    });
  const cfg = {
    schema_version: 1,
    project: { name: "integration" },
    scope: ["page"],
    quality: {
      approval,
      commands: {
        suite: [
          process.execPath,
          "-e",
          "console.log('token'+'='+'abcdef');process.exit(0)",
        ],
      },
    },
  };
  put("upturn-flow.yml", cfg);
  cli(0, "init");
  return { cwd, cli, put, answer, cfg };
}
const review = (role) => ({
  context: "manual",
  role,
  reviewer: "operator-" + role,
  status: "pass",
  evidence: "page line 1",
  reason: "controlled regression fixture",
});
test("AI-free validate blocks unapproved commands, fails nonzero and records redacted output", (t) => {
  const { cwd, cli, put, cfg } = project(t);
  assert.equal(cli(2, "validate", "--code").state, "blocked");
  const r = cli(0, "validate", "--code", "--allow-commands");
  assert.equal(r.state, "succeeded");
  assert.ok(
    !readFileSync(
      join(cwd, ".upturn-flow/runs/" + r.id + "/iterations/001/suite.log"),
      "utf8",
    ).includes("abcdef"),
  );
  cfg.quality.commands.suite = [process.execPath, "-e", "process.exit(1)"];
  put("upturn-flow.yml", cfg);
  assert.equal(
    cli(1, "validate", "--code", "--allow-commands").state,
    "failed",
  );
});
test("approval on validate performs one final pass", (t) => {
  const { cli, answer } = project(t, true);
  const r = cli(2, "validate", "--code", "--allow-commands");
  assert.equal(r.state, "awaiting_approval");
  answer(r, [review("approval")]);
  const done = cli(0, "resume", r.id, "--allow-commands");
  assert.equal(done.rounds.length, 2);
  assert.equal(done.state, "succeeded");
});
test("assisted workflow persists, verifies independent evidence and reports exact final snapshot", (t) => {
  const { cli, put, answer } = project(t);
  const r = cli(
    2,
    "run",
    "build-feature",
    "--brief",
    "controlled",
    "--allow-commands",
  );
  assert.equal(r.phase, "build");
  put("page", "example");
  answer(r);
  const q = cli(2, "resume", r.id, "--allow-commands");
  assert.equal(q.phase, "review", q.reason);
  answer(q, q.roles.map(review));
  const done = cli(0, "resume", r.id, "--allow-commands");
  assert.equal(done.state, "succeeded");
  assert.equal(cli(0, "report", r.id).rounds.at(-1).hash, q.rounds.at(-1).hash);
});
test("tampered checkpoint command cannot run on resume", (t) => {
  const { cwd, cli, put } = project(t);
  const r = cli(
    2,
    "run",
    "build-feature",
    "--brief",
    "controlled",
    "--allow-commands",
  );
  const path = ".upturn-flow/runs/" + r.id + "/manifest.json";
  const manifest = JSON.parse(readFileSync(join(cwd, path)));
  manifest.config.quality.commands.suite = ["changed"];
  put(path, manifest);
  assert.match(
    cli(2, "resume", r.id, "--allow-commands").error,
    /policy differs/,
  );
});

test(
  "headless contract uses independent processes and bounded argv (scripted CLI only)",
  { skip: process.platform === "win32" },
  (t) => {
    const { cwd, cli, cfg, put } = project(t);
    const original = process.env.PATH;
    const bin = mkdtempSync(join(tmpdir(), "flow-fake-"));
    t.after(() => {
      process.env.PATH = original;
      rmSync(bin, { recursive: true, force: true });
    });
    process.env.PATH = bin + ":" + original;
    writeFileSync(
      join(bin, "codex"),
      `#!/usr/bin/env node
 const fs=require('node:fs')
 if(process.argv.includes('--version')){console.log('0.0.1');process.exit(0)}
 const pack=fs.readFileSync(0,'utf8')
 const ans=JSON.parse(pack.split('\\n').find(s=>s.startsWith('{"schema_version":1,"challenge":')))
 ans.summary='controlled integration test'
 if(!ans.reviews.length){
 if(!process.argv.includes('workspace-write'))process.exit(1)
 fs.writeFileSync('page','candidate')
 }else{
 if(!process.argv.includes('read-only'))process.exit(2)
 ans.reviews=ans.reviews.map(r=>({...r,reviewer:String(process.pid),reason:'test',status:'pass',evidence:'page line 1'}))
 }
 console.log(JSON.stringify(ans))`,
      { mode: 0o755 },
    );
    cfg.loops = { review_concurrency: 2 };
    put("upturn-flow.yml", cfg);
    const r = cli(
      0,
      "run",
      "build-feature",
      "--tool",
      "codex",
      "--mode",
      "cli",
      "--allow-commands",
      "--allow-provider",
      "--brief",
      "test",
    );
    assert.equal(r.calls, 3);
    assert.equal(r.state, "succeeded");
    assert.equal(r.environment.toolVersion, "0.0.1");
  },
);
test("tampering with retained command evidence blocks resume", (t) => {
  const { cli, put, answer } = project(t, true);
  const r = cli(2, "validate", "--code", "--allow-commands");
  answer(r, [review("approval")]);
  put(".upturn-flow/runs/" + r.id + "/iterations/001/suite.log", "edited");
  assert.equal(cli(2, "resume", r.id, "--allow-commands").state, "blocked");
});
