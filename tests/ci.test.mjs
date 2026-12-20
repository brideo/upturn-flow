import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { resolveConfig } from "../dist/core/contracts.js";

test("consumer examples resolve complete profiles and commands", () => {
  for (const id of ["laravel", "magento", "nextjs"]) {
    const cfg = resolveConfig("examples/" + id + "/upturn-flow.yml");
    assert.ok(cfg.project.profiles.includes(id));
    assert.ok(Object.keys(cfg.quality.commands).length >= 3);
  }
});
test("CI templates expose read-only workflow calls and pinned actions", () => {
  for (const name of ["page-quality", "framework"]) {
    const workflow = parse(
      readFileSync(".github/workflows/" + name + ".yml", "utf8"),
    );
    assert.ok("workflow_call" in workflow.on);
    assert.deepEqual(workflow.permissions, { contents: "read" });
    for (const job of Object.values(workflow.jobs)) {
      for (const step of job.steps) {
        if (step.uses)
          assert.match(step.uses, /^actions\/[\w-]+@[0-9a-f]{40}$/);
        if (step.run) assert.doesNotMatch(step.run, /\$\{\{\s*inputs\./);
      }
    }
  }
});
