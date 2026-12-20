import { checkpoint, report, type Run } from "./contracts.js";
import { write, redact } from "./io.js";
const plain = (value: string) => value.replace(/[<>[\]\x00-\x1f]/g, " ");
export const directory = (r: Run) => ".upturn-flow/runs/" + r.id;
export function save(r: Run) {
  const dir = directory(r);
  const doc = checkpoint.parse(r);
  write(dir + "/manifest.json", doc);
  write(dir + "/checkpoints/" + r.history.length + ".json", doc);
  const candidates = r.rounds.filter((q) =>
    q.stage.startsWith("iterations"),
  ).length;
  const last = r.rounds.at(-1);
  const eligible = r.rounds.filter(
    (q) =>
      q.stage.startsWith("iterations") &&
      q.results.every((g) => !["skipped", "error"].includes(g.status)) &&
      !q.blocking.some((id) =>
        /functionality|security|secret-scan|journey/.test(id),
      ) &&
      !r.rounds.some(
        (other) =>
          other.stage.startsWith("final") &&
          other.hash === q.hash &&
          other.blocking.length,
      ),
  );
  const best = eligible
    .reverse()
    .sort((a, b) => a.blocking.length - b.blocking.length)[0];
  const data = report.parse({
    best_candidate: best?.stage,
    ...doc,
    elapsed_ms: Date.now() - r.start,
    candidates,
    remediations: Math.max(0, candidates - 1),
    open: last?.blocking ?? [],
  });
  write(dir + "/report.json", data);
  const lines = [
    "# " + r.workflow + " • " + r.state,
    plain(r.reason),
    "Run " + r.id + " · " + r.mode + " / " + r.tool + " · " + r.version,
    "Candidates " +
      candidates +
      " · remediations " +
      data.remediations +
      " · " +
      data.elapsed_ms +
      " ms",
    "Skills " + r.skills.join(", "),
    "Best observed candidate for manual inspection — " +
      (best?.stage ?? "none"),
    ...r.config.quality.exceptions.map((e) =>
      plain(
        "Declared exception for " +
          e.gate +
          " in " +
          e.scope +
          " · " +
          e.owner +
          " through " +
          e.expiry +
          " · " +
          e.reason,
      ),
    ),
    "## Before and after",
  ];
  for (const q of r.rounds) {
    lines.push(
      "### " + q.stage + " · " + q.hash.slice(0, 12),
      "Changed since discovery — " +
        (q.changed.map(plain).join(", ") || "none"),
      "| Gate | Outcome | Evidence |",
      "|---|---|---|",
    );
    for (const g of q.results) {
      const evidence = g.evidence
        ? "[artifact](" + q.stage + "/" + g.evidence + ") "
        : "";
      lines.push(
        "| " +
          g.id +
          " | " +
          g.status +
          " | " +
          evidence +
          plain(redact(g.reason)).replace(/[|\n]/g, " ") +
          (typeof g.metrics?.score === "number"
            ? " · " + g.metrics.score
            : "") +
          " |",
      );
    }
    lines.push("[Measurements](" + q.stage + "/results.json)");
  }
  lines.push(
    "## Proposed PR summary",
    ...r.summaries.map(plain),
    "Outcome " +
      r.state +
      ". Outstanding checks — " +
      (data.open.join(", ") || "see stop reason"),
    "## History",
    ...r.history.map(plain),
    "Lab results cannot establish field CWV. Automated accessibility coverage is partial. Review local artifacts before sharing.",
  );
  write(
    dir + "/report.md",
    lines.join("\n\n").replace(/\|\n\n\|/g, "|\n|") + "\n",
  );
  return data;
}
