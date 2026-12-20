import { start } from "../dist/core/engine.js";
import { config, home, json, read } from "../dist/core/contracts.js";
import { lifecycle } from "../dist/core/install.js";
import { browser } from "../dist/validators/browser.js";
import { write, mkdir, hash } from "../dist/core/io.js";
import { review } from "../examples/demo/review.mjs";
import { mkdtempSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";
const fixture = home + "examples/demo/";
const external = process.argv.includes("--devtools");
mkdir(".demo");
const project = mkdtempSync(resolve(".demo/run-"));
process.chdir(project);
execFileSync("git", ["init", "-q"]);
const { url: base_url, fixture: entry, ...web } = json(fixture + "web.json");
const cfg = config.parse({
  design: { instructions: "design.md" },
  web: { ...web, base_url },
  schema_version: 1,
  project: { name: "workshop", profiles: ["generic"] },
  scope: ["index.html"],
});
write(".upturn-flow/.gitignore", "/runs/\n/busy\n");
write("upturn-flow.yml", cfg);
lifecycle("init", cfg);
write("design.md", read(fixture + "design.md"));
write("index.html", read(fixture + entry));
const demo = {
  build(n, blocking) {
    if (n === 2 && !blocking.some((id) => id.startsWith("seo")))
      throw Error("Expected metadata failure");
    if (n === 3 && !blocking.some((id) => id.startsWith("accessibility")))
      throw Error("Expected label failure");
    if (n > 3) throw Error("Script has no further repairs");
    if (
      n === 1 &&
      (!read("design.md").includes("--pine") ||
        !read("index.html").includes(".action"))
    )
      throw Error("Design primitives missing");
    write("index.html", read(fixture + "steps/" + n + ".html"));
  },
  review: () => review(read("index.html")),
  async probe(dir) {
    if (!external) return browser(json(fixture + "web.json"), dir);
    const sha = hash(read("index.html"));
    console.log("PROBE " + resolve(dir));
    for (let i = 0; i < 1800; i++) {
      if (existsSync(dir + "/probe.json")) {
        const data = json(dir + "/probe.json");
        if (sha !== data.sha || data.views.length !== 2)
          throw Error("Invalid Chrome fixture evidence");
        return data.views
          .flatMap((m, i) => {
            if (!existsSync(dir + "/" + i + ".png") || !m.axe)
              throw Error("Missing capture");
            return Object.entries({
              seo:
                m.title === "Workshop planner" &&
                m.description &&
                m.canonical === "http://127.0.0.1/" &&
                m.h1 === 1,
              "structured-data": m.schema,
              design: m.color === "rgb(22, 77, 59)" && !m.overflow,
              accessibility: m.violations.every(
                (v) => !["serious", "critical"].includes(v.impact),
              ),
              functionality: m.open && m.copy,
            }).map(([id, pass]) => ({
              id: id + "-" + i,
              status: pass ? "pass" : "fail",
              reason: "Chrome file fixture " + id + " at " + m.width + "px",
              metrics: m,
              evidence: i + ".png",
            }));
          })
          .concat([
            {
              id: "performance",
              status: "not_applicable",
              reason: "File fixture, no HTTP Lighthouse or field data",
            },
          ]);
      }
      await sleep(200);
    }
    throw Error("Chrome probe timed out");
  },
};
const result = await start(
  cfg,
  "rebuild-page",
  { tool: external ? "Chrome DevTools fixture" : "Playwright fixture" },
  false,
  demo,
);
console.log(
  project + "/.upturn-flow/runs/" + result.id,
  result.state,
  result.reason,
  result.rounds.map((q) => [q.stage, q.blocking]),
);
if (result.state !== "succeeded" || result.candidates !== 3)
  process.exitCode = 1;
