import assert from "node:assert/strict";
import test from "node:test";
import {
  mkdtempSync,
  rmSync,
  writeFileSync,
  readFileSync,
  existsSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { abort, execute, redact, lock } from "../dist/core/io.js";

test("recover a stale PID, reject nested access, preserve replacement owner", async (t) => {
  const cwd = process.cwd();
  const dir = mkdtempSync(join(tmpdir(), "flow-io-"));
  t.after(() => {
    process.chdir(cwd);
    rmSync(dir, { recursive: true, force: true });
  });
  process.chdir(dir);
  const path = ".upturn-flow/busy";
  await lock(async () => {
    await assert.rejects(
      lock(async () => {}),
      /active/,
    );
  });
  assert(!existsSync(path));
  writeFileSync(path, "2147483646");
  await assert.rejects(
    lock(() => {
      throw Error("worker stopped");
    }),
    /worker stopped/,
  );
  assert(!existsSync(path));
  await lock(async () => {
    writeFileSync(path, "123");
  });
  assert.equal(readFileSync(path, "utf8"), "123");
  writeFileSync(path, "-1");
  await assert.rejects(
    lock(async () => {}),
    /Invalid lock/,
  );
});

test("private keys, URL credentials, identifiers and auth headers are scrubbed", () => {
  const input = [
    "https://user:hideMe@host.test/path",
    "Bearer hideMe",
    "--token hideMe",
    "Authorization: hideMe",
    '{"api_key":"hideMe"}',
    "-----BEGIN RSA PRIVATE KEY-----\nhideMe\n-----END RSA PRIVATE KEY-----",
    "hideMe@example.org",
  ].join("\n");
  assert(!redact(input).includes("hideMe"));
  assert.equal(redact("score 95"), "score 95");
});
test("commands do not inherit unrelated credentials and preserve argv boundaries", async () => {
  process.env.FLOW_IO_TEST_SECRET = "hideMe";
  const res = await execute(
    [
      process.execPath,
      "-e",
      "console.log(process.env.FLOW_IO_TEST_SECRET,process.argv[1])",
      "a && b",
    ],
    "",
    3000,
  );
  delete process.env.FLOW_IO_TEST_SECRET;
  assert.equal(res.code, 0);
  assert.equal(res.output.trim(), "undefined a && b");
});
test("timeout, unavailable executable and cancellation never report success", async () => {
  const command = [process.execPath, "-e", "setInterval(()=>{},5000)"];
  const missing = await execute(["flow-invalid-absent-command"], "", 1000);
  assert(missing.error);
  assert.equal(missing.code, null);
  const timeout = await execute(command, "", 80);
  assert.equal(timeout.error, "Timed out");
  assert.equal(timeout.code, null);
  const run = execute(command, "", 3000);
  setTimeout(() => abort.abort(), 50);
  const stopped = await run;
  assert.equal(stopped.error, "Cancelled");
  assert.equal(stopped.code, null);
  await assert.rejects(execute(command, "", 1000), /Budget/);
});
