import { z } from "zod";
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
export const home = fileURLToPath(new URL("../../", import.meta.url));
export const read = (file: string) => readFileSync(file, "utf8");
export const json = (file: string) => JSON.parse(read(file));
const v = z.literal(1),
  str = z.string().trim().min(1),
  id = str.regex(/^[a-z][a-z0-9_-]*$/),
  ids = z.array(id),
  num = z.number().int().positive(),
  commands = z.record(id, z.array(str).min(1));
const obj = z.strictObject;
export const profile = obj({ schema_version: v, id, skills: ids, commands });
export const preset = obj({
  schema_version: v,
  workflow: id,
  path: z
    .string()
    .regex(/^\/(?!\/)[^\\?#\s]*$/)
    .optional(),
  brief: str.max(4000),
  criteria: z.array(str.max(1000)).min(1).max(50),
  pending: z.array(str.max(1000)).max(50),
});
export const flow = obj({
  schema_version: v,
  id,
  description: str,
  skills: ids,
  page: z.boolean(),
  readonly: z.boolean(),
  baseline: z.boolean(),
  loop: id,
  stages: ids,
  gates: ids,
  brief: str,
});
export const loop = obj({
  schema_version: v,
  id,
  skills: ids,
  focus: str,
  children: ids,
});
export const gate = obj({
  schema_version: v,
  id,
  required: z.boolean(),
  description: str,
});
export const result = obj({
  id: str,
  status: z.enum([
    "pass",
    "fail",
    "warning",
    "skipped",
    "not_applicable",
    "error",
  ]),
  reason: str,
  evidence: str.optional(),
  metrics: z.record(z.string(), z.unknown()).optional(),
});
export type Result = z.infer<typeof result>;
const exception = obj({
  gate: id,
  owner: str,
  reason: str,
  scope: str,
  expiry: z.iso.date(),
});
const quality = obj({
  commands: commands.default({}),
  exceptions: z.array(exception).default([]),
  lighthouse: obj({
    performance: num.max(100).default(95),
    runs: num.max(9).default(3),
  }).prefault({}),
  accessibility: obj({
    critical_violations: z.literal(0),
    serious_violations: z.literal(0),
  }).optional(),
  approval: z.boolean().default(false),
  max_score_drop: z.number().nonnegative().default(5),
  required: ids.default([]),
});
const budgets = obj({
  max_iterations: num.max(50).default(4),
  max_duration_minutes: num.max(1440).default(45),
  max_no_progress_iterations: num.default(2),
  max_depth: num.max(5).default(2),
  timeout_seconds: num.default(120),
  max_calls: num.default(64),
  review_concurrency: num.max(4).default(1),
  retries: z.number().int().min(0).max(3).default(1),
});
export const config = obj({
  schema_version: v,
  project: obj({ name: str, profiles: ids.default([]) }),
  tools: ids.default(["universal"]),
  scope: z.array(str).default([]),
  design: obj({
    instructions: str.optional(),
    components: str.optional(),
    tokens: str.optional(),
  }).default({}),
  skills: obj({ enable: ids }).default({ enable: [] }),
  web: obj({
    base_url: str.default("http://127.0.0.1:3000"),
    paths: z.array(str).max(20).default([]),
    viewports: z
      .array(obj({ width: num.max(4096), height: num.max(4096) }))
      .min(1)
      .max(6)
      .default([
        { width: 390, height: 844 },
        { width: 1440, height: 900 },
      ]),
    requiredTypes: z.array(str).optional(),
    preserve: z.array(str).optional(),
    tokens: z
      .array(obj({ selector: str, property: str, value: str }))
      .optional(),
    actions: z.array(obj({ selector: str, expect: str })).optional(),
    links: z
      .array(str.regex(/^\/(?!\/)/))
      .min(1)
      .max(20)
      .optional(),
    screenshotHashes: z
      .array(z.string().regex(/^[0-9a-f]{64}$/))
      .min(1)
      .max(6)
      .optional(),
    webmcp: obj({ fallback: str, command: id.optional() }).optional(),
    field: obj({
      source: str,
      window: str,
      device: str,
      lcp: z.number().nonnegative(),
      inp: z.number().nonnegative(),
      cls: z.number().nonnegative(),
    }).optional(),
    canonical: str.optional(),
    requireField: z.boolean().optional(),
  }).prefault({}),
  quality: quality.prefault({}),
  loops: budgets.prefault({}),
});
export type Config = z.infer<typeof config>;
export const review = obj({
  role: str,
  reviewer: str,
  context: z.enum(["fresh", "manual", "same-context", "scripted"]),
  status: z.enum(["pass", "fail"]),
  evidence: str,
  reason: str,
});
export const response = obj({
  schema_version: v,
  challenge: str,
  summary: str,
  reviews: z.array(review),
});
export const finding = obj({
  id: str,
  category: str,
  severity: z.enum(["critical", "high", "medium", "low", "info"]),
  location: str,
  evidence: str,
  description: str,
  standard: str,
  remediation: str,
  confidence: str,
  source: str,
  status: str,
  history: z.array(str),
});
export const snapshot = z.record(str, str);
export const round = obj({
  stage: str.regex(/^(baseline|iterations\/\d{3}|final(-\d+)?)$/),
  hash: str,
  at: str,
  duration_ms: z.number(),
  results: z.array(result).min(1),
  changed: z.array(str),
  blocking: z.array(str),
  retries: z.number(),
  artifacts: snapshot.optional(),
});
export const checkpoint = obj({
  schema_version: v,
  id: str,
  root: str,
  version: str,
  bundle: str,
  workflow: str,
  mode: str,
  tool: str,
  brief: z.string(),
  urls: z.array(str),
  skills: ids,
  roles: ids,
  config,
  state: z.enum([
    "planned",
    "running",
    "awaiting_input",
    "awaiting_approval",
    "validating",
    "reviewing",
    "remediating",
    "succeeded",
    "failed",
    "blocked",
    "cancelled",
    "exhausted",
  ]),
  phase: z.enum([
    "baseline",
    "build",
    "validate",
    "review",
    "final",
    "remediate",
    "report",
    "approval",
  ]),
  reason: z.string(),
  start: z.number(),
  deadline: z.number(),
  calls: z.number(),
  stalled: z.number(),
  files: snapshot,
  original: snapshot,
  rounds: z.array(round),
  history: z.array(str),
  challenge: z.union([z.literal(""), z.uuid()]),
  findings: z.array(finding),
  summaries: z.array(str),
  environment: z.record(str, str),
});
export type Run = z.infer<typeof checkpoint>;
export const report = checkpoint.extend({
  elapsed_ms: z.number(),
  candidates: z.number(),
  remediations: z.number(),
  open: z.array(str),
  best_candidate: str.optional(),
});
function catalog<T extends { id: string }>(dir: string, schema: z.ZodType<T>) {
  const map = new Map<string, T>();
  for (const file of readdirSync(home + dir).filter((n) =>
    n.endsWith(".json"),
  )) {
    const entry = schema.parse(json(home + dir + "/" + file));
    if (file !== entry.id + ".json") throw Error(file);
    map.set(entry.id, entry);
  }
  return map;
}
export function catalogs() {
  const flows = catalog("workflows", flow),
    loops = catalog("loops", loop),
    profiles = catalog("profiles", profile),
    gates = catalog("gates", gate);
  const skills = readdirSync(home + "skills").filter((n) =>
    existsSync(home + "skills/" + n + "/SKILL.md"),
  );
  const visit = (name: string, path: string[]): number => {
    const item = loops.get(name);
    if (!item || path.includes(name) || path.length >= 5)
      throw Error("Invalid loop dependency " + name);
    return (
      1 + Math.max(0, ...item.children.map((c) => visit(c, [...path, name])))
    );
  };
  for (const l of loops.keys()) visit(l, []);
  for (const g of gates.values())
    if (!g.required) throw Error("Core policy cannot be disabled");
  for (const f of flows.values()) {
    if (
      new Set(f.stages).size !== f.stages.length ||
      !f.skills.length ||
      new Set(f.skills).size !== f.skills.length
    )
      throw Error("Repeated or missing plan element");
    const stages = [
      "discover",
      ...(f.baseline ? ["baseline"] : []),
      ...(f.readonly ? [] : ["build"]),
      "validate",
      "review",
      ...(f.readonly ? [] : ["remediate"]),
      "final",
      "report",
    ];
    if (
      stages.join() != f.stages.join() ||
      !loops.has(f.loop) ||
      f.gates.some((g) => !gates.has(g)) ||
      ["project", "review", ...(f.page ? ["browser"] : [])].some(
        (g) => !f.gates.includes(g),
      )
    )
      throw Error("Invalid plan " + f.id);
  }
  for (const item of [
    ...flows.values(),
    ...profiles.values(),
    ...loops.values(),
  ])
    for (const s of item.skills)
      if (!skills.includes(s)) throw Error("Unknown skill " + s);
  return { flows, loops, profiles, gates, skills, visit };
}
export function discover() {
  const pkg = existsSync("package.json") ? json("package.json") : {},
    php = existsSync("composer.json") ? json("composer.json") : {};
  const deps = {
    ...pkg.dependencies,
    ...pkg.devDependencies,
    ...php.require,
    ...php["require-dev"],
  };
  const profiles = Object.entries({
    javascript: !!pkg.scripts || !!pkg.dependencies,
    php: !!php.require,
    typescript: deps.typescript,
    laravel: deps["laravel/framework"],
    magento: Object.keys(deps).some((n) => n.startsWith("magento/")),
    inertia: Object.keys(deps).some(
      (n) => n.startsWith("@inertiajs/") || n.startsWith("inertiajs/"),
    ),
    react: deps.react,
    nextjs: deps.next,
    tailwind: deps.tailwindcss,
  })
    .filter(([, v]) => v)
    .map(([k]) => k);
  return {
    profiles: profiles.length ? profiles : ["generic"],
    scripts: Object.keys(pkg.scripts || {}),
    technologies: Object.keys(deps)
      .filter(
        (key) =>
          key.startsWith("hyva-themes/") ||
          ["alpinejs", "tailwindcss"].includes(key),
      )
      .sort(),
    instructions: [
      "AGENTS.md",
      "CLAUDE.md",
      "GEMINI.md",
      ".github/copilot-instructions.md",
      "docs/design-system.md",
      "resources/js/components",
      "src/components",
      "components",
      "resources/css/app.css",
      ".storybook",
    ].filter((n) => existsSync(n)),
  };
}
/** User-invoked entry points. Never load these into worker prompts. */
export const manualSkills = ["discovery", "init", "run"];
export function resolveConfig(file: string, override?: string) {
  const cfg = config.parse(parse(read(file), { maxAliasCount: 10 }));
  if (override) cfg.project.profiles = ids.parse(override.split(","));
  if (!cfg.project.profiles.length) cfg.project.profiles = discover().profiles;
  const c = catalogs();
  for (const p of cfg.project.profiles)
    if (!c.profiles.has(p)) throw Error("Unknown profile " + p);
  for (const s of cfg.skills.enable)
    if (manualSkills.includes(s) || !c.skills.includes(s))
      throw Error("Unknown or invocation-only skill " + s);
  for (const key of Object.keys(cfg.quality.commands))
    if (/^(review-|required-|project$|approval$|secret-scan$)/.test(key))
      throw Error("Reserved command name " + key);
  if (
    cfg.web.webmcp?.command &&
    !Object.hasOwn(cfg.quality.commands, cfg.web.webmcp.command)
  )
    throw Error("Unknown WebMCP contract command");
  if (
    cfg.web.screenshotHashes &&
    cfg.web.screenshotHashes.length !== cfg.web.viewports.length
  )
    throw Error("Expected a reference for each viewport");
  if (
    cfg.quality.lighthouse.performance < 95 ||
    cfg.quality.lighthouse.runs < 3
  )
    throw Error("Minimum Lighthouse policy 95 / 3 runs");
  return cfg;
}
