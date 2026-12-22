import test from "node:test";
import assert from "node:assert/strict";
import { parse } from "yaml";
import { catalogs, manualSkills, read, home } from "../dist/core/contracts.js";

test("every canonical skill is discoverable, indexed and independently reviewable", () => {
  const { skills, profiles, flows, loops } = catalogs();
  const references = new Set(
    [...profiles.values(), ...flows.values(), ...loops.values()].flatMap(
      (item) => item.skills,
    ),
  );
  const index = read(home + "docs/standards.md");
  // Manual entry points must never be included in worker prompts.
  for (const id of manualSkills) {
    assert(!references.has(id));
    const front = read(home + "skills/" + id + "/SKILL.md").split(/^---$/m)[1];
    assert.equal(parse(front)["disable-model-invocation"], true, id);
  }
  assert.deepEqual(new Set(skills), new Set([...references, ...manualSkills]));
  for (const id of skills) {
    const source = read(home + "skills/" + id + "/SKILL.md");
    const [prefix, front, body] = source.split(/^---$/m);
    assert.equal(prefix, "");
    const { name, description } = parse(front);
    assert.equal(name, id);
    assert.match(name, /^[a-z0-9]+(-[a-z0-9]+)*$/);
    assert.ok(
      name.length <= 64 &&
        description.length <= 1024 &&
        description.startsWith("Use when"),
    );
    for (const section of ["Independent review", "Evidence", "Limits"])
      assert.ok(body.includes("## " + section), id);
    assert.match(body, /https:\/\/.*reviewed \d{4}-\d{2}-\d{2}/);
    assert.ok(index.includes("../skills/" + id + "/SKILL.md"));
  }
});

test("all mandatory flows and stack specializations resolve without cross-stack assumptions", () => {
  const { profiles, flows, visit } = catalogs();
  assert.equal(visit("build", []), 2);
  for (const id of "generic laravel php magento javascript typescript react nextjs inertia tailwind".split(
    " ",
  )) {
    assert.deepEqual(profiles.get(id).skills, id === "generic" ? [] : [id]);
  }
  for (const id of "build-page rebuild-page build-feature audit-page audit-website review-code review-pull-request fix-bug refactor-code optimise-seo optimise-performance accessibility-audit security-audit upgrade-dependencies implement-webmcp redesign-page".split(
    " ",
  )) {
    const flow = flows.get(id);
    assert.equal(flow.readonly, /audit|review/.test(id));
    assert.equal(flow.baseline, id !== "build-page");
    assert.ok(flow.skills.every((s) => !profiles.has(s)));
    if (flow.page)
      assert.ok(
        flow.skills.includes("accessibility") && flow.gates.includes("browser"),
      );
  }
});

test("loop dependencies reject cycles and missing children", () => {
  const { loops, visit } = catalogs();
  loops.get("seo").children = ["build"];
  assert.throws(() => visit("build", []), /Invalid loop dependency/);
  loops.get("seo").children = ["missing"];
  assert.throws(() => visit("build", []), /Invalid loop dependency/);
});

test("Claude marketplace resolves the canonical root plugin and README commands", () => {
  const load = (path) => JSON.parse(read(home + path));
  const marketplace = load(".claude-plugin/marketplace.json");
  const plugin = load(".claude-plugin/plugin.json");
  const entry = marketplace.plugins.find((item) => item.name === plugin.name);
  assert.equal(entry.source, "./");
  assert.equal(plugin.version, load("package.json").version);
  assert.equal(plugin.repository, "https://github.com/brideo/upturn-flow");
  const readme = read(home + "README.md");
  assert.ok(readme.includes("/plugin marketplace add brideo/upturn-flow"));
  assert.ok(
    readme.includes(`/plugin install ${plugin.name}@${marketplace.name}`),
  );
});
