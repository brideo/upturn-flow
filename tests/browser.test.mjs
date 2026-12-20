import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  structured,
  median,
  safeRoute,
  browser,
} from "../dist/validators/browser.js";
import { review } from "../examples/demo/review.mjs";

const base = "http://localhost:3000/";
test("browser scope blocks credentials, external origins, destructive paths and queries", async () => {
  assert.ok(safeRoute("/about", base));
  for (const path of [
    "//localhost:8080/",
    "http://x@localhost:3000/",
    "/%64elete/",
    "/list?token=a",
    "data:,test",
    "//example.org/",
  ]) {
    assert.equal(safeRoute(path, base), false);
  }
  assert.equal(
    (await browser({ url: "https://example.org/" }, "."))[0].status,
    "error",
  );
});
test("JSON-LD arrays, graph, required type and visible entity checks", () => {
  const data = JSON.stringify([
    {
      "@context": "https://schema.org",
      "@graph": [{ "@type": "WebPage", name: "About" }],
    },
  ]);
  assert.deepEqual(structured([data], ["WebPage"], "About").problems, []);
  assert.equal(structured([data], ["WebPage"], "Home").problems.length, 1);
  assert.equal(
    structured([data, "{"], ["Product"], "About").problems.length,
    2,
  );
});
test("median rejects missing and nonfinite lab samples", () => {
  assert.equal(median([98, 90, 95]), 95);
  assert.equal(median([91, 95]), 93);
  for (const scores of [[], [NaN], [101]]) assert.throws(() => median(scores));
});
test("scripted specialist reviews detect label fix and design regression", () => {
  const load = (file) =>
    review(readFileSync("examples/demo/" + file + ".html", "utf8"))
      .filter((r) => r.status === "fail")
      .map((r) => r.id);
  assert.ok(load("index").includes("design-review"));
  assert.deepEqual(load("steps/2"), ["accessibility-review"]);
  assert.deepEqual(load("steps/3"), []);
});

import {
  fieldGate,
  scopedLinks,
  screenshotDigest,
} from "../dist/validators/browser.js";
test("destination list is explicit, bounded and local", () => {
  assert.deepEqual(scopedLinks(["/about", "/about", "/about-us/"], base), [
    base + "about",
    base + "about-us/",
  ]);
  for (const path of [
    "../escape",
    "/logout",
    "/a/../b",
    "//outside",
    "/a?b",
    "/a#b",
    "/%64elete",
    "/a\\b",
    "http://localhost:3000/",
  ]) {
    assert.throws(() => scopedLinks([path], base));
  }
  assert.throws(() => scopedLinks(Array(21).fill("/"), base));
});
test("field p75 thresholds and availability remain independent of lab scores", () => {
  const data = {
    source: "unit test",
    window: "synthetic",
    device: "mobile",
    lcp: 2500,
    inp: 200,
    cls: 0.1,
  };
  assert.equal(fieldGate(undefined, true).status, "skipped");
  assert.equal(fieldGate(undefined).status, "not_applicable");
  assert.equal(fieldGate(data, true).status, "pass");
  for (const key of ["inp", "lcp", "cls"]) {
    const bad = { ...data, [key]: data[key] + 1 };
    assert.equal(fieldGate(bad, true).status, "fail");
    assert.equal(fieldGate(bad).status, "warning");
    assert.equal(fieldGate({ ...data, [key]: -1 }).status, "error");
  }
  assert.equal(fieldGate({ ...data, window: "" }).status, "error");
});
test("reference digest is SHA-256 of exact bytes", () => {
  assert.equal(
    screenshotDigest(Buffer.from("abc")),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
  assert.notEqual(
    screenshotDigest(Buffer.from("abc")),
    screenshotDigest(Buffer.from("abd")),
  );
});
