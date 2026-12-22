import test from "node:test";
import assert from "node:assert/strict";
import { resolveConfig } from "../dist/core/contracts.js";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const dir = "skills/discovery/";
const read = (file) => readFileSync(dir + file, "utf8");
const skill = read("SKILL.md");

test("discovery links resolve and separate document and tracker approval", () => {
  const links = [...skill.matchAll(/\]\((references\/[^)]+)\)/g)].map((m) => m[1]);
  assert.deepEqual([...new Set(links)].sort(), [
    "references/competitors.md",
    "references/deliverables.md",
    "references/interview.md",
    "references/trackers.md",
  ]);
  for (const link of links) assert(existsSync(dir + link), link);
  for (const text of [
    "one question at a time",
    "Save these documents, revise something, or cancel?",
    "Saving documents is not permission to write to a tracker",
    "--dry-run",
  ])
    assert(skill.includes(text), text);
  // Review must be done before the client saves or anything reaches a tracker.
  const review = skill.indexOf("complete the independent review below");
  assert(review > 0 && review < skill.indexOf("Save these documents"));
  const documents = read("references/deliverables.md");
  for (const name of ["brief", "commercial-case", "research", "competitors", "roadmap"])
    assert(documents.includes("### " + name + ".md"), name);
});

test("advertised question counts match the guide", () => {
  const questions = read("references/interview.md").match(/^\d+\. .+$/gm);
  const core = questions.filter((q) => q.includes("**Core.**"));
  assert(skill.includes(`about ${questions.length} short questions`));
  assert(skill.includes(`quick one about ${core.length}`));
});

test("every question asks one thing and fits an option menu", () => {
  const blocks = read("references/interview.md")
    .split("## Questions")[1]
    .split("## Reading")[0]
    .split(/^(?=\d+\. )/m)
    .slice(1);
  assert(blocks.length > 20);
  const labels = new Set();
  for (const block of blocks) {
    const [title] = block.split("\n");
    const label = title.match(/`([^`]+)`/)?.[1];
    assert(label && label.length <= 12, title);
    assert(!labels.has(label), title);
    labels.add(label);
    assert.equal(title.match(/\?/g)?.length, 1, title);
    const options = block.match(/^ +- Options: (.+)$/m)?.[1];
    assert(options, title);
    const tailored = /^(Suggest|Three|Four) /.test(options);
    const count = options.split(" | ").length;
    assert(tailored || (count >= 2 && count <= 4), title);
    assert(!/\bOther\b/.test(options), title);
  }
});

test("competitor review follows the interview and reaches project setup", () => {
  const at = (text) => {
    assert(skill.includes(text), text);
    return skill.indexOf(text);
  };
  assert(at("## 2. Interview") < at("## 3. Research competitors"));
  assert(at("## 3. Research competitors") < at("## 5. Document"));
  assert(skill.includes("--competitors"));
  assert(read("references/competitors.md").includes("**not seen**"));
  assert(readFileSync("skills/init/SKILL.md", "utf8").includes("competitors.md"));
});

test("commercial worked examples follow the documented model", () => {
  const guide = read("references/deliverables.md");
  const examples = JSON.parse(guide.split("```json\n")[1].split("```")[0]);
  const up = (value) => Math.ceil(Number(value.toFixed(6)));
  for (const [name, x] of Object.entries(examples)) {
    const profit = x.average_sale * x.gross_margin;
    const cost = x.build_cost + x.running_cost_per_month * 12;
    const customers = up(cost / (profit * x.purchases_per_year));
    const enquiries = up(customers / x.close_rate);
    assert.deepEqual(
      x.break_even,
      {
        sales: up(cost / profit),
        customers,
        enquiries,
        visits_per_month: up(enquiries / x.conversion_rate / 12),
      },
      name,
    );
    const won = x.visits_per_month * x.conversion_rate * x.close_rate;
    assert.equal(x.new_customers_per_month, won, name);
    let payback = x.build_cost / (won * profit - x.running_cost_per_month);
    if (x.purchases_per_year > 1) {
      let balance = -x.build_cost;
      for (payback = 0; balance < 0 && payback < 600; ) {
        payback++;
        balance +=
          ((won * payback * x.purchases_per_year) / 12) * profit -
          x.running_cost_per_month;
      }
    }
    assert.equal(x.payback_months, Number(payback.toFixed(1)), name);
  }
  assert(examples.comes_back.purchases_per_year > 1);
  assert(guide.includes(`need ${examples.buys_once.break_even.customers} extra customers`));
});

test("discovery cannot be enabled for unattended workers", (t) => {
  const cwd = mkdtempSync(join(tmpdir(), "discovery-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const file = join(cwd, "flow.yml");
  for (const id of ["discovery", "init", "run"]) {
    writeFileSync(
      file,
      JSON.stringify({
        schema_version: 1,
        project: { name: "x", profiles: ["generic"] },
        skills: { enable: [id] },
      }),
    );
    assert.throws(() => resolveConfig(file), /invocation-only/);
  }
});
