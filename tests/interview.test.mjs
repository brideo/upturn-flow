import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync, execFileSync } from "node:child_process";
import {
  existsSync,
  readFileSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { parse } from "yaml";
const read = (file) => readFileSync(file, "utf8");
const guide = read("skills/init/references/setup.md");
const config = guide.split("```yaml\n")[1].split("```")[0];
const preset = JSON.parse(guide.split("```json\n")[1].split("```")[0]);
const file = ".upturn-flow/flows/migrate-to-hyva.json";
function repo(t) {
  const cwd = mkdtempSync(join(tmpdir(), "interview-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  execFileSync("git", ["init", "-q"], { cwd });
  const put = (path, body) =>
    writeFileSync(
      join(cwd, path),
      typeof body === "string" ? body : JSON.stringify(body),
    );
  const cli = (code, ...args) => {
    const r = spawnSync(
      process.execPath,
      [resolve("dist/cli/main.js"), ...args, "--json"],
      { cwd, encoding: "utf8", timeout: 15000 },
    );
    assert.equal(r.status, code, r.stderr || r.stdout);
    return JSON.parse(r.stdout || r.stderr);
  };
  put("composer.json", {
    require: {
      "magento/product-community-edition": "*",
      "hyva-themes/magento2-default-theme": "*",
    },
  });
  put("package.json", { devDependencies: { alpinejs: "*", tailwindcss: "*" } });
  put("CLAUDE.md", "existing guidance");
  return { cwd, cli, put };
}
test("setup is user invoked and describes cancellation, interview and preview", () => {
  const source = read("skills/init/SKILL.md");
  const meta = parse(source.split("---")[1]);
  assert.equal(meta.name, "init");
  assert.equal(meta["disable-model-invocation"], true);
  for (const text of [
    "one focused question at a time",
    "Cancel leaves the project unchanged",
    "--dry-run",
    "Apply these changes",
    "references/setup.md",
  ])
    assert.ok(source.includes(text));
});
test("Hyvä discovery, no-write preview, draft blocking and idempotent init", (t) => {
  const { cwd, cli, put } = repo(t);
  const preview = cli(0, "init", "--dry-run");
  assert(preview.info.profiles.includes("magento"));
  assert(preview.info.profiles.includes("tailwind"));
  assert.deepEqual(preview.info.technologies, [
    "alpinejs",
    "hyva-themes/magento2-default-theme",
    "tailwindcss",
  ]);
  for (const name of [".upturn-flow", "upturn-flow.yml"])
    assert(!existsSync(join(cwd, name)));
  mkdirSync(join(cwd, ".upturn-flow/flows"), { recursive: true });
  put(file, preset);
  put("upturn-flow.yml", config);
  assert.deepEqual(
    cli(0, "init", "--dry-run").presets[0].pending,
    preset.pending,
  );
  cli(0, "init");
  const lock = read(join(cwd, ".upturn-flow/lock.json"));
  assert.deepEqual(cli(0, "init").create, []);
  assert.equal(read(join(cwd, ".upturn-flow/lock.json")), lock);
  assert.equal(read(join(cwd, "CLAUDE.md")), "existing guidance");
  assert.equal(read(join(cwd, "upturn-flow.yml")), config);
  assert(cli(0, "list", "workflows").includes("migrate-to-hyva"));
  assert.match(
    cli(2, "run", "migrate-to-hyva").error,
    /Unresolved setup decisions/,
  );
  put(file, { ...preset, pending: [] });
  assert.match(
    cli(2, "run", "migrate-to-hyva", "--path", "/checkout").error,
    /route differs/,
  );
  assert.match(cli(2, "run", "migrate-to-hyva").error, /scope/);
});
test("saved project flow supplies requirements to the actual base workflow", (t) => {
  const { cwd, cli, put } = repo(t);
  mkdirSync(join(cwd, ".upturn-flow/flows"), { recursive: true });
  put(file, {
    schema_version: 1,
    workflow: "build-feature",
    brief: "Adapt a template",
    criteria: ["Respect the approved palette"],
    pending: [],
  });
  put("upturn-flow.yml", {
    ...parse(config),
    scope: ["template.phtml"],
    quality: {
      commands: { tests: [process.execPath, "-e", "process.exit(0)"] },
    },
  });
  cli(0, "init");
  const r = cli(
    2,
    "run",
    "migrate-to-hyva",
    "--allow-commands",
    "--brief",
    "Keep header",
  );
  assert.equal(r.workflow, "build-feature");
  assert.equal(r.state, "awaiting_input");
  const task = read(
    join(cwd, ".upturn-flow/runs", r.id, "task-packs", r.challenge + ".md"),
  );
  for (const text of [
    "migrate-to-hyva",
    "Respect the approved palette",
    "Keep header",
    "template.phtml",
  ])
    assert(task.includes(text));
});
test("local presets cannot weaken the shared plan or override built-ins", (t) => {
  const { cwd, cli, put } = repo(t);
  mkdirSync(join(cwd, ".upturn-flow/flows"), { recursive: true });
  for (const change of [
    { workflow: "unknown" },
    { path: "//external.test/" },
    { path: "/product/../checkout" },
    { commands: { bad: ["unsafe"] } },
    { approval: false },
    { criteria: [] },
  ]) {
    put(file, { ...preset, ...change });
    assert(cli(2, "init", "--dry-run").error);
  }
  put(file, preset);
  put(".upturn-flow/flows/rebuild-page.json", preset);
  assert.match(cli(2, "init").error, /reserved/);
  assert(!existsSync(join(cwd, "upturn-flow.yml")));
});

test("run skill starts a saved native job and resumes the same review", (t) => {
  const skill = read("skills/run/SKILL.md");
  const meta = parse(skill.split("---")[1]);
  assert.equal(meta.name, "run");
  assert.equal(meta["disable-model-invocation"], true);
  const { cwd, cli, put } = repo(t);
  mkdirSync(join(cwd, ".upturn-flow/flows"), { recursive: true });
  put(".upturn-flow/flows/check-theme.json", {
    schema_version: 1,
    workflow: "review-code",
    brief: "Review the existing storefront.",
    criteria: ["Check theme dependency declarations"],
    pending: [],
  });
  put("upturn-flow.yml", {
    ...parse(config),
    quality: { commands: { tests: [process.execPath, "-e", "process.exit(0)"] } },
  });
  cli(0, "init");
  const command = skill.match(/^upturn-flow run NAME (.+)$/m)[1];
  const r = cli(2, "run", "check-theme", ...command.split(" ").filter(x=>x!=="--json"));
  assert.equal(r.mode, "native");
  assert.equal(r.tool, "claude-code");
  assert.equal(r.state, "awaiting_input");
  assert.equal(r.phase, "review");
  const pack = ".upturn-flow/runs/" + r.id + "/task-packs/" + r.challenge;
  assert.match(read(join(cwd, pack + ".md")), /Check theme dependency declarations/);
  put(pack + ".json", {
    schema_version: 1,
    challenge: r.challenge,
    summary: "Controlled test only",
    reviews: r.roles.map(role => ({
      role, reviewer: "fixture-" + role, context: "manual", status: "pass",
      reason: "Synthetic review for protocol test", evidence: "composer.json line 1",
    })),
  });
  const done = cli(0, "resume", r.id, "--allow-commands");
  assert.equal(done.id, r.id);
  assert.equal(done.state, "succeeded");
  assert.equal(cli(0, "report", r.id).rounds.at(-1).stage, "final");
});
