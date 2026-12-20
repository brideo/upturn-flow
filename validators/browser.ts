import { createHash, randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { readFileSync, realpathSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { execFile } from "node:child_process";
import { setTimeout as delay } from "node:timers/promises";
import { promisify } from "node:util";

const load = createRequire(import.meta.url);
type Result = {
  id: string;
  status: "pass" | "fail" | "error" | "not_applicable" | "skipped" | "warning";
  reason: string;
  metrics?: Record<string, unknown>;
  evidence?: string;
};

export function safeRoute(target: string, base: string) {
  const url = new URL(target, base);
  return (
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) &&
    url.origin === new URL(base).origin &&
    /^https?:$/.test(url.protocol) &&
    !url.username &&
    !url.password &&
    !url.search &&
    !/(^|\/)(delete|logout|remove|destroy|unsubscribe|signout)(\/|$)/i.test(
      decodeURIComponent(url.pathname),
    )
  );
}

export function scopedLinks(paths: string[], base: string) {
  if (!Array.isArray(paths) || !paths.length || paths.length > 20)
    throw Error("Expected 1–20 paths");
  return [
    ...new Set(
      paths.map((path) => {
        if (
          !/^\/(?!\/)[a-zA-Z0-9._~/-]*$/.test(path) ||
          !safeRoute(path, base) ||
          new URL(path, base).pathname !== path
        )
          throw Error("Unsafe link path");
        return new URL(path, base).href;
      }),
    ),
  ];
}

async function checkLinks(
  targets: string[],
  signal?: AbortSignal,
): Promise<Result> {
  const statuses: number[] = [];
  for (const target of targets) {
    if (statuses.length) await delay(200, undefined, { signal });
    const timeout = AbortSignal.timeout(5000);
    const response = await fetch(target, {
      redirect: "manual",
      credentials: "omit",
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
    });
    statuses.push(response.status);
    await response.body?.cancel();
  }
  return {
    id: "links",
    status: statuses.every((n) => n >= 200 && n < 300) ? "pass" : "fail",
    reason: "Explicit destination GETs must return 2xx",
    metrics: { targets, statuses },
  };
}

export function fieldGate(data: unknown, required = false): Result {
  const id = "field-cwv";
  if (data === undefined)
    return {
      id,
      status: required ? "skipped" : "not_applicable",
      reason:
        "No real-user data supplied. Lab results cannot establish field CWV.",
    };
  const { source, window, device, lcp, inp, cls } = (data ?? {}) as Record<
    string,
    any
  >;
  if (
    ![source, window, device].every((s) => typeof s === "string" && s.trim()) ||
    ![lcp, inp, cls].every((n) => Number.isFinite(n) && n >= 0)
  )
    return {
      id,
      status: "error",
      reason:
        "Supply field source, window, device and finite nonnegative p75 values",
    };
  const ok = lcp <= 2500 && inp <= 200 && cls <= 0.1;
  return {
    id,
    status: ok ? "pass" : required ? "fail" : "warning",
    reason:
      "Project-supplied p75 against LCP ≤ 2500 ms, INP ≤ 200 ms and CLS ≤ 0.1",
    metrics: { source, window, device, lcp, inp, cls },
  };
}

export function screenshotDigest(bytes: Buffer) {
  return createHash("sha256").update(bytes).digest("hex");
}

export function structured(
  scripts: string[],
  required: string[],
  text: string,
) {
  const types = new Set<string>(),
    problems: string[] = [];
  function visit(entity: any, inherited = false) {
    if (Array.isArray(entity))
      return entity.forEach((value) => visit(value, inherited));
    if (!entity || typeof entity !== "object") {
      problems.push("Expected an entity");
      return;
    }
    if (!inherited && !/^https?:\/\/schema\.org\/?$/.test(entity["@context"]))
      problems.push("Check schema.org context");
    if (entity["@graph"]) return visit(entity["@graph"], true);
    const kinds = [entity["@type"]].flat();
    for (const kind of kinds) {
      if (typeof kind !== "string" || !/^[A-Z]\w+$/.test(kind))
        problems.push("Missing or malformed type");
      else types.add(kind);
    }
    if (
      required.some((t) => kinds.includes(t)) &&
      (!entity.name || !text.includes(entity.name))
    )
      problems.push("Expected visible entity name");
    if (
      kinds.includes("Product") &&
      required.includes("Product") &&
      !entity.offers &&
      !entity.review &&
      !entity.aggregateRating
    )
      problems.push(
        "Product snippet requires offers, review or aggregateRating",
      );
  }
  for (const script of scripts) {
    try {
      visit(JSON.parse(script));
    } catch {
      problems.push("Invalid JSON-LD");
    }
  }
  for (const kind of required)
    if (!types.has(kind)) problems.push("Missing " + kind);
  return { types: Array.from(types), problems };
}

export function median(scores: number[]) {
  if (
    !scores.length ||
    scores.some((n) => !Number.isFinite(n) || n < 0 || n > 100)
  )
    throw Error("Invalid performance sample");
  const sorted = [...scores].sort((a, b) => a - b);
  return (
    (sorted[Math.floor(scores.length / 2)]! +
      sorted[Math.floor((scores.length - 1) / 2)]!) /
    2
  );
}

async function performanceGate(web: any): Promise<Result> {
  const id = "performance";
  if (web.fixture)
    return {
      id,
      status: "not_applicable",
      reason: "Synthetic route has no HTTP server for Lighthouse",
    };
  if (process.env.UPTURN_LIGHTHOUSE !== "1")
    return {
      id,
      status: "error",
      reason:
        "Approve isolated preview with UPTURN_LIGHTHOUSE=1 and install Lighthouse on PATH",
    };
  const scores: number[] = [];
  try {
    const runs = web.runs ?? 3;
    if (!Number.isInteger(runs) || runs < 1 || runs > 10) throw Error();
    let version = "",
      device = "";
    for (let i = 0; i < runs; i++) {
      const { stdout } = await promisify(execFile)(
        "lighthouse",
        [
          web.url,
          "--only-categories=performance",
          "--output=json",
          "--output-path=stdout",
          "--quiet",
          "--chrome-flags=--headless",
        ],
        { timeout: 90000, maxBuffer: 16 * 1024 * 1024, signal: web.signal },
      );
      const data = JSON.parse(String(stdout));
      if (
        data.runtimeError ||
        data.finalDisplayedUrl !== web.url ||
        typeof data.categories.performance.score !== "number"
      )
        throw Error();
      version = data.lighthouseVersion;
      device = data.configSettings.formFactor;
      scores.push(data.categories.performance.score * 100);
    }
    const score = median(scores),
      target = web.performance ?? 95;
    return {
      id,
      status: score >= target ? "pass" : "fail",
      reason: "Lighthouse lab median " + score + " vs " + target,
      metrics: { score, scores, version, device },
    };
  } catch {
    return {
      id,
      status: "error",
      reason: "Lighthouse failed, redirected or produced invalid measurements",
      metrics: { scores },
    };
  }
}

function inspect(doc: Document) {
  const attr = (q: string, name = "content") =>
    doc.querySelector(q)?.getAttribute(name)?.trim() || "";
  return {
    structure: Object.fromEntries(
      [
        "main",
        "nav",
        "article",
        "section",
        "header",
        "footer",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "a",
        "img",
        "form",
        "label",
        "input",
        "button",
        "select",
        "textarea",
        "script",
      ].map((tag) => [tag, doc.querySelectorAll(tag).length]),
    ),
    title: doc.title.trim(),
    description: attr('meta[name="description"]'),
    canonical: attr('link[rel="canonical"]', "href"),
    robots: attr('meta[name="robots"]'),
    headings: Array.from(doc.querySelectorAll("h1"), (h) =>
      h.textContent?.trim(),
    ),
    scripts: Array.from(
      doc.querySelectorAll('script[type="application/ld+json"]'),
      (s) => s.textContent || "",
    ),
    missingAlt: doc.querySelectorAll("img:not([alt])").length,
    badLinks: doc.querySelectorAll('a[href=""],a[href^="javascript:"]').length,
  };
}

export async function browser(web: any, dir: string): Promise<Result[]> {
  const results: Result[] = [];
  let instance: any;
  const abort = () => {
    void instance?.close().catch(() => {});
  };
  try {
    if (!safeRoute(web.url, web.url)) throw Error();
    const fixture = web.fixture;
    if (
      fixture &&
      (fixture !== "index.html" || realpathSync(fixture) !== resolve(fixture))
    )
      throw Error();
    const links =
      web.links === undefined ? [] : scopedLinks(web.links, web.url);
    if (fixture && links.length) throw Error();
    const { chromium } = load("playwright");
    instance = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_EXECUTABLE_PATH,
      timeout: 15000,
    });
    web.signal?.addEventListener("abort", abort);
    const viewports = web.viewports ?? [
      { width: 390, height: 844 },
      { width: 1440, height: 900 },
    ];
    if (
      !viewports.length ||
      (web.screenshotHashes !== undefined &&
        (!Array.isArray(web.screenshotHashes) ||
          web.screenshotHashes.length !== viewports.length))
    )
      throw Error();
    if (links.length) results.push(await checkLinks(links, web.signal));
    for (const [i, viewport] of viewports.entries()) {
      web.signal?.throwIfAborted();
      const context = await instance.newContext({
        viewport,
        serviceWorkers: "block",
        acceptDownloads: false,
      });
      const page = await context.newPage();
      page.setDefaultTimeout(5000);
      let errors = 0;
      page.on("pageerror", () => errors++);
      page.on("console", (m: any) => {
        if (m.type() === "error") errors++;
      });
      page.on("requestfailed", () => errors++);
      page.on("response", (r: any) => {
        if (r.status() >= 400) errors++;
      });
      await context.routeWebSocket("**/*", (ws: any) => ws.close());
      await context.route("**/*", async (route: any) => {
        const request = route.request();
        if (
          request.method() !== "GET" ||
          request.redirectedFrom() ||
          !safeRoute(request.url(), web.url)
        )
          return route.abort();
        if (fixture)
          return request.url() === web.url
            ? route.fulfill({
                contentType: "text/html",
                body: readFileSync(fixture),
              })
            : route.abort();
        try {
          const res = await route.fetch({ maxRedirects: 0, timeout: 10000 });
          if (res.status() >= 300 && res.status() < 400) return route.abort();
          return route.fulfill({ response: res });
        } catch {
          return route.abort();
        }
      });
      const response = await page.goto(web.url, {
        waitUntil: "load",
        timeout: 20000,
      });
      if (!response) throw Error();
      const key = i + "-" + randomUUID();
      const evidence = "viewport-" + key + ".png";
      const screenshot = await page.screenshot({
        animations: "disabled",
        timeout: 10000,
      });
      writeFileSync(join(dir, evidence), screenshot, {
        flag: "wx",
        mode: 0o600,
      });
      const check = (
        id: string,
        pass: boolean,
        reason: string,
        metrics: Record<string, unknown> = {},
      ) => {
        results.push({
          id: id + "-" + i,
          status: pass ? "pass" : "fail",
          reason,
          metrics: { ...metrics, viewport, browser: instance.version() },
          evidence,
        });
      };
      const screenshotHash = screenshotDigest(screenshot);
      if (web.screenshotHashes) {
        const expectedHash = web.screenshotHashes[i];
        check(
          "visual",
          screenshotHash === expectedHash,
          "Exact PNG digest comparison",
          { screenshotHash, expectedHash },
        );
      }
      const source = await response.text();
      if (fixture) {
        writeFileSync(join(dir, "source-" + key + ".html.txt"), source, {
          flag: "wx",
          mode: 0o600,
        });
        writeFileSync(
          join(dir, "rendered-" + key + ".html.txt"),
          await page.content(),
          { flag: "wx", mode: 0o600 },
        );
      }
      const server = await page.evaluate(
        inspect,
        await page.evaluateHandle(
          (html: string) => new DOMParser().parseFromString(html, "text/html"),
          source,
        ),
      );
      const dom = await page.evaluate(
        inspect,
        await page.evaluateHandle(() => document),
      );
      const text = await page.locator("body").innerText();
      const expected = web.canonical ?? web.url;
      const fields = (data: any) =>
        Boolean(
          data.title &&
          data.description &&
          data.canonical === expected &&
          data.headings.length === 1 &&
          data.headings[0] &&
          !data.badLinks &&
          !data.missingAlt,
        );
      const limited = (data: any) => ({
        structure: data.structure,
        title: data.title.slice(0, 120),
        description: data.description.slice(0, 300),
        canonical: data.canonical.split(/[?#]/)[0].slice(0, 180),
        robots: data.robots.slice(0, 80),
        h1Count: data.headings.length,
        missingAlt: data.missingAlt,
        badLinks: data.badLinks,
      });
      check(
        "seo",
        fields(dom) && fields(server),
        "Server and rendered title, description, canonical, h1, links and alt attributes",
        {
          server: limited(server),
          dom: limited(dom),
          robotsHeader: response.headers()["x-robots-tag"] || "",
        },
      );
      const graph = structured(dom.scripts, web.requiredTypes ?? [], text);
      const initial = structured(server.scripts, web.requiredTypes ?? [], text);
      check(
        "structured-data",
        !graph.problems.length && !initial.problems.length,
        "JSON-LD syntax and declared entities",
        { graph, initial },
      );
      const layout = await page.evaluate(
        (tokens: any[]) => ({
          overflow: document.documentElement.scrollWidth > innerWidth,
          mismatch: tokens.filter((t) => {
            const node = document.querySelector(t.selector);
            return (
              !node ||
              getComputedStyle(node).getPropertyValue(t.property) !== t.value
            );
          }).length,
          webmcp:
            typeof (document as any).modelContext?.registerTool === "function",
          loadMs: (
            performance.getEntriesByType(
              "navigation",
            )[0] as PerformanceNavigationTiming
          )?.duration,
        }),
        web.tokens ?? [],
      );
      check(
        "design",
        !layout.overflow && !layout.mismatch,
        "Viewport fit and configured computed styles",
        { ...layout, screenshotHash },
      );
      if (web.webmcp) {
        check(
          "webmcp",
          Boolean(
            layout.webmcp &&
            web.webmcp.fallback &&
            (await page.locator(web.webmcp.fallback).isVisible()),
          ),
          "API detection and visible fallback only",
        );
        if (!web.webmcp.command)
          results.push({
            id: "webmcp-contract-" + i,
            status: "skipped",
            reason:
              "Require independent registration and consent contract tests",
          });
      } else
        results.push({
          id: "webmcp-" + i,
          status: "not_applicable",
          reason: "No browser agent action declared",
        });
      await page.addScriptTag({ path: load.resolve("axe-core/axe.min.js") });
      const audit = await page.evaluate(async () => {
        const axe = (window as any).axe;
        const report = await axe.run();
        return {
          version: axe.version,
          incomplete: report.incomplete.length,
          violations: report.violations.map((v: any) => ({
            id: v.id,
            impact: v.impact,
            count: v.nodes.length,
          })),
        };
      });
      check(
        "accessibility",
        !audit.violations.some((v: any) =>
          ["critical", "serious"].includes(v.impact),
        ),
        "axe serious and critical violations must be zero",
        audit,
      );
      const missing = (web.preserve ?? []).filter(
        (phrase: string) => !text.includes(phrase),
      );
      let failed = 0;
      for (const action of web.actions ?? []) {
        try {
          const target = page.locator(action.selector);
          await target.focus();
          await target.press("Enter");
          await page.locator(action.expect).waitFor({ state: "visible" });
        } catch {
          failed++;
        }
      }
      check(
        "functionality",
        !failed && !missing.length,
        "Preserve text and keyboard journeys",
        { failed, missing: missing.length, actions: web.actions?.length ?? 0 },
      );
      check(
        "browser",
        response.status() === 200 && !errors,
        "HTTP 200 and no console, script or network errors",
        { status: response.status(), errors },
      );
      await context.close();
    }
  } catch {
    results.push({
      id: "browser",
      status: "error",
      reason:
        "Check Playwright, installed Chromium, allowed localhost URL, fixture path, browser permissions and CSP",
    });
    return results;
  } finally {
    web.signal?.removeEventListener("abort", abort);
    await instance?.close().catch(() => {});
  }
  results.push(await performanceGate(web));
  results.push(fieldGate(web.field, web.requireField));
  return results;
}
