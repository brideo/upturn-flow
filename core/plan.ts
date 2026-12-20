import { z } from "zod";
import { catalogs, flow, config, type Run } from "./contracts.js";
const step = z.strictObject({
  stage: z.enum([
    "discover",
    "baseline",
    "build",
    "validate",
    "review",
    "remediate",
    "final",
    "report",
  ]),
  after: z.array(z.string()),
  parallel: z.array(z.string()),
  permission: z.enum(["read", "write"]),
  when: z.enum([
    "always",
    "candidate",
    "blocking_with_budget",
    "all_required_pass",
  ]),
  failure: z.enum(["stop", "collect", "remediate"]),
  timeout_seconds: z.number().int().positive(),
});
export const plan = flow.extend({
  inputs: z.strictObject({
    brief: z.string(),
    urls: z.array(z.string()),
    scope: z.array(z.string()),
  }),
  dependencies: z.array(step),
  limits: config.shape.loops,
  approval: z.boolean(),
  outputs: z.tuple([z.literal("report.md"), z.literal("report.json")]),
});
export function compile(r: Run) {
  const c = catalogs(),
    f = c.flows.get(r.workflow)!;
  const stages = f.stages.filter(
    (s) =>
      r.mode !== "validate" ||
      ["discover", "validate", "report"].includes(s) ||
      (s === "final" && r.config.quality.approval),
  );
  return plan.parse({
    ...f,
    inputs: { brief: r.brief, urls: r.urls, scope: r.config.scope },
    dependencies: stages.map((stage, i) => ({
      stage,
      after: stages.slice(Math.max(0, i - 1), i),
      parallel: stage === "review" ? r.roles : [],
      permission: ["build", "remediate"].includes(stage) ? "write" : "read",
      when:
        stage === "remediate"
          ? "blocking_with_budget"
          : stage === "review"
            ? "candidate"
            : stage === "final"
              ? "all_required_pass"
              : "always",
      failure:
        stage === "baseline"
          ? "collect"
          : !f.readonly && ["validate", "review", "final"].includes(stage)
            ? "remediate"
            : "stop",
      timeout_seconds: r.config.loops.timeout_seconds,
    })),
    approval: r.config.quality.approval,
    outputs: ["report.md", "report.json"],
    limits: r.config.loops,
  });
}
// Specialist work runs in the parent candidate cycle. A child receives only its
// own blockers, has no additional allocation and cannot grant write permission.
export function specialists(r: Run) {
  const c = catalogs(),
    root = c.flows.get(r.workflow)!.loop;
  const blockers = r.rounds.at(-1)?.blocking ?? [];
  const jobs: {
    loop: string;
    focus: string;
    depth: number;
    blockers: string[];
  }[] = [];
  function visit(name: string, depth: number) {
    if (depth > r.config.loops.max_depth) throw Error("Loop depth exceeded");
    const l = c.loops.get(name)!;
    const matching = blockers.filter(
      (g) =>
        l.skills.some((skill) => g.includes(skill)) ||
        g.includes(name) ||
        (name === "test" && /functionality|browser|unit/.test(g)),
    );
    if (depth === 1 || matching.length)
      jobs.push({
        loop: name,
        focus: l.focus,
        depth,
        blockers: depth === 1 ? blockers : matching,
      });
    for (const child of l.children) visit(child, depth + 1);
  }
  visit(root, 1);
  return jobs;
}
