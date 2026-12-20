// Controlled check results exercise coordination only. The browser demo supplies page evidence.
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { start, drive } from "../dist/core/engine.js";
import {
  config,
  checkpoint,
  report,
  json,
  read,
} from "../dist/core/contracts.js";
import { write, abort, execute } from "../dist/core/io.js";
import { directory } from "../dist/core/report.js";

function repo(t, loops = {}, quality = {}) {
  const root = mkdtempSync(join(tmpdir(), "flow-engine-")),
    cwd = process.cwd();
  t.after(() => {
    process.chdir(cwd);
    rmSync(root, { recursive: true, force: true });
  });
  process.chdir(root);
  execFileSync("git", ["init", "-q"]);
  write(".upturn-flow/lock.json", {});
  write("page", "initial");
  write("notes", "existing dirty data");
  return config.parse({
    schema_version: 1,
    project: { name: "test" },
    scope: ["page"],
    loops,
    quality,
  });
}
const gate = (status, id = "functional") => ({
  id,
  status,
  reason: "controlled " + status,
});
function fixture(statuses, overrides = {}) {
  let call = 0;
  return {
    build: (n) => write("page", "version " + n),
    review: () => [gate("pass", "review-design")],
    probe: async () => [gate(statuses[call++] ?? "fail")],
    ...overrides,
  };
}
const run = (cfg, demo) => start(cfg, "rebuild-page", {}, false, demo);
const restore = (r) => checkpoint.parse(json(directory(r) + "/manifest.json"));
function reply(r, reviews = [], challenge = r.challenge) {
  write(directory(r) + "/task-packs/" + r.challenge + ".json", {
    schema_version: 1,
    summary: "test only",
    challenge,
    reviews,
  });
}
test("baseline, two failed candidates, targeted remediation and final evidence agree", async (t) => {
  const requests = [];
  const r = await run(
    repo(t),
    fixture(["fail", "fail", "pass", "pass", "pass"], {
      build(n, ids) {
        requests.push(ids);
        write("page", "version " + n);
      },
      review: () => [
        gate(read("page") === "version 2" ? "fail" : "pass", "review-design"),
      ],
    }),
  );
  assert.equal(r.state, "succeeded");
  assert.deepEqual(requests, [
    ["functional"],
    ["functional"],
    ["review-design"],
  ]);
  assert.deepEqual(
    r.rounds.map((q) => q.stage),
    ["baseline", "iterations/001", "iterations/002", "iterations/003", "final"],
  );
  assert.equal(r.candidates, 3);
  assert.equal(r.remediations, 2);
  assert.equal(r.rounds.at(-1).hash, r.rounds.at(-2).hash);
  assert.ok(
    r.findings.length === 2 && r.findings.every((f) => f.status === "resolved"),
  );
  assert.deepEqual(report.parse(json(directory(r) + "/report.json")), r);
  assert.match(read(directory(r) + "/report.md"), /iterations\/003/);
  assert.equal(read("notes"), "existing dirty data");
});
test("failure during final validation never inherits candidate success", async (t) => {
  const r = await run(
    repo(t, { max_iterations: 1 }),
    fixture(["pass", "pass", "fail"]),
  );
  assert.equal(r.state, "exhausted");
  assert.equal(r.rounds.at(-1).stage, "final");
  assert.deepEqual(r.open, ["functional"]);
  assert.equal(r.candidates, 1);
});
test("final failure permits remediation within the remaining budget", async (t) => {
  const r = await run(
    repo(t, { max_iterations: 2 }),
    fixture(["pass", "pass", "fail", "pass", "pass"]),
  );
  assert.equal(r.state, "succeeded");
  assert.equal(r.candidates, 2);
  assert.deepEqual(
    r.rounds.filter((q) => q.stage.startsWith("final")).map((q) => q.stage),
    ["final", "final-2"],
  );
});
test("successive edits without better outcomes stop early", async (t) => {
  const r = await run(repo(t), fixture([]));
  assert.equal(r.state, "exhausted");
  assert.equal(r.candidates, 3);
  assert.match(r.reason, /progress/i);
});
test("candidate oscillation stops before a second assessment of the same bytes", async (t) => {
  const r = await run(
    repo(t),
    fixture([], { build: (n) => write("page", String(n % 2)) }),
  );
  assert.equal(r.state, "exhausted");
  assert.equal(r.candidates, 2);
  assert.match(r.reason, /oscillat/i);
});
for (const status of ["error", "skipped"])
  test(status + " blocks before edits", async (t) => {
    const r = await run(repo(t), fixture([status]));
    assert.equal(r.state, "blocked");
    assert.equal(read("page"), "initial");
  });
test("explicit required evidence cannot be satisfied by an unrelated passing gate", async (t) => {
  const r = await run(
    repo(t, { max_iterations: 1 }, { required: ["field"] }),
    fixture(["pass", "pass"]),
  );
  assert.equal(r.state, "exhausted");
  assert.ok(r.open.includes("required-field"));
});
test("readonly review cannot edit files without invalidating the run", async (t) => {
  const r = await run(
    repo(t),
    fixture(["pass", "pass"], {
      review() {
        write("notes", "unrelated external edit");
        return [gate("pass", "review-design")];
      },
    }),
  );
  assert.equal(r.state, "blocked");
  assert.equal(read("notes"), "unrelated external edit");
});
test("approval pauses and resumes from disk before exact final validation", async (t) => {
  const demo = fixture(["pass", "pass", "pass"]);
  const r = await run(repo(t, {}, { approval: true }), demo);
  assert.equal(r.state, "awaiting_approval");
  reply(r, [
    {
      role: "approval",
      reviewer: "test operator",
      context: "manual",
      status: "pass",
      reason: "controlled test",
      evidence: "page line 1",
    },
  ]);
  const done = await drive(restore(r), {}, demo);
  assert.equal(done.state, "succeeded");
  assert.equal(done.rounds.at(-1).stage, "final");
});
test("assisted writer cannot resume over unrelated changes", async (t) => {
  const r = await start(repo(t), "build-page", { brief: "test" });
  assert.equal(r.state, "awaiting_input");
  write("notes", "keep this");
  reply(r);
  const done = await drive(restore(r), {});
  assert.equal(done.state, "blocked");
  assert.equal(read("notes"), "keep this");
});
test("assisted resume rejects an answer from a different challenge", async (t) => {
  const r = await start(repo(t), "build-page", { brief: "test" });
  write("page", "candidate");
  reply(r, [], "other");
  assert.equal((await drive(restore(r), {})).state, "blocked");
});
test("nested budget and preview origin checked before work", (t) => {
  const cfg = repo(t, { max_depth: 1 });
  assert.throws(() => start(cfg, "rebuild-page", {}), /depth/i);
  cfg.loops.max_depth = 2;
  assert.throws(
    () => start(cfg, "rebuild-page", { path: "//example.org/" }),
    /scope/i,
  );
});
test("project command timeouts terminate the process", async () => {
  const outcome = await execute(
    [process.execPath, "-e", "setInterval(()=>{},1000)"],
    "",
    100,
  );
  assert.match(outcome.error, /timed out/i);
});
// AbortController is process-global. Keep this last in its own node:test file.
test("cancellation prevents the next write", async (t) => {
  const r = await run(
    repo(t),
    fixture([], {
      probe: async () => {
        abort.abort();
        return [gate("pass")];
      },
    }),
  );
  assert.equal(r.state, "cancelled");
  assert.equal(read("page"), "initial");
});
