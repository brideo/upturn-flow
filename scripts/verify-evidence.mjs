import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { home, json, report } from "../dist/core/contracts.js";
import { hash } from "../dist/core/io.js";
const dir = home + "examples/evidence/";
const data = report.parse(json(dir + "report.json"));
assert.deepEqual(
  data.rounds.map((r) => r.blocking.length),
  [8, 7, 3, 0, 0],
);
for (const [i, r] of data.rounds.entries()) {
  const base = dir + r.stage + "/";
  const source =
    home +
    "examples/demo/" +
    (i ? "steps/" + Math.min(i, 3) + ".html" : "index.html");
  const probe = json(base + "probe.json");
  assert.equal(probe.sha, hash(readFileSync(source)));
  assert.deepEqual(json(base + "results.json"), r);
  for (const [j, view] of probe.views.entries()) {
    const image = readFileSync(base + j + ".png");
    assert.equal(image.readUInt32BE(16), view.width);
    assert.equal(image.readUInt32BE(20), view.height);
    if (i === 4)
      assert.equal(
        hash(image),
        hash(readFileSync(dir + "iterations/003/" + j + ".png")),
      );
  }
}
assert.equal(data.rounds[3].hash, data.rounds[4].hash);
console.log(
  "Stored fixture digests, gate history and ten image dimensions verified. No new browser run.",
);
const second = home + "examples/repeat/";
const repeat = report.parse(json(second + "report.json"));
assert.deepEqual(
  repeat.rounds.map((r) => r.blocking),
  data.rounds.map((r) => r.blocking),
);
assert.equal(repeat.state, "succeeded");
assert.equal(repeat.rounds[3].hash, repeat.rounds[4].hash);
for (const r of repeat.rounds) {
  const base = second + r.stage + "/";
  assert.deepEqual(json(base + "results.json"), r);
  assert.equal(
    json(base + "probe.json").sha,
    json(dir + r.stage + "/probe.json").sha,
  );
  for (const [name, digest] of Object.entries(r.artifacts))
    assert.equal(hash(readFileSync(base + name)), digest);
}
console.log(
  "Second run has the same blockers and HTML digests. Screenshot hashes verified.",
);
