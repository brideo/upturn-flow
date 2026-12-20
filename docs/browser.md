# Local browser checks

Install a reviewed Playwright release supporting routeWebSocket (1.48 or newer) where the CLI module can resolve it. For a source checkout, use `npm install --no-save --package-lock=false playwright@1.56.1` in that checkout after npm ci, then `./node_modules/.bin/playwright install chromium`. Pin your chosen version and matching browser in CI. PLAYWRIGHT_EXECUTABLE_PATH optionally selects an existing compatible binary. Chromium and Lighthouse remain separate prerequisites. The Node tests cover gate logic and fixture rules independently of browser availability.

Run against disposable synthetic data, with no credentials, real customers, telemetry or sensitive screens. Restrict outbound network at the OS/container boundary. Browser routing is defense in depth. Playwright uses new contexts, blocks service workers and WebSockets, and intercepts requests for same-origin localhost HTTP(S) GETs. Redirects, query strings and common destructive paths are rejected. Preview assets with query strings will fail. Use a dedicated local build. Even GETs can change state in some applications. Confirm safety before running. Screenshots, URLs and metadata may contain private content and require local review before sharing.

## Browser validator inputs

See [web.json](../examples/demo/web.json) for a concrete validator input. The fixture intercepts the exact configured URL with the contents of index.html in the working directory. It has no server. Use a real preview without fixture for HTTP testing.

- viewports lists width and height in CSS pixels. The default pair is 390 × 844 and 1440 × 900. Each viewport has a numbered screenshot before interaction.
- canonical defaults to the target URL. Title, description, one non-empty h1, canonical, basic anchor and image alt checks apply to server and rendered HTML. Robots directives are observations. Use explicit audit paths to check destinations. No discovery crawl or external requests are needed.
- requiredTypes expects a list of schema.org names. Matching entities need names present in rendered body text. The graph check covers simple contexts, arrays and @graph, with a basic Product snippet prerequisite. It cannot verify vocabulary completeness, search eligibility or business facts.
- preserve lists literal text that must remain visible. tokens lists selector, computed CSS property and exact serialized value. actions lists selector and expect pairs. Each target receives focus and Enter, followed by a visibility check for the expected selector. Test navigation order, error states, focus appearance and screen readers separately. An empty action list supplies no journey coverage.
- A declared WebMCP action needs a visible fallback and document.modelContext.registerTool detection. Set web.webmcp.fallback to a visible selector and web.webmcp.command to the required project check ID under quality.commands. The command must verify registration, inputs, outputs, rejection, authorization and consent independently. Missing command selection blocks completion. No action declaration means N/A. Test browser support and permissions before enabling agent interaction.
- axe-core blocks critical and serious violations. Incomplete checks require manual investigation. Passing this gate cannot establish WCAG conformance. CSP blocking axe injection prevents certification.

## Links and visual regression

Set web.links to 1–20 reviewed absolute paths, for example ["/about", "/terms"]. The validator de-duplicates these paths and requests only the configured destinations on the local preview origin, once per page check. GETs have a five second timeout, a 200 ms pause between requests, no cookies and no redirect following. A non-2xx response fails. This tests reachability, independently of whether an anchor is present. Queries, fragments, path traversal and encoded paths are rejected. Do not configure destination probes for synthetic intercepted fixtures.

Server and rendered DOM measurements include semantic element counts, without recording arbitrary element attributes or form values. Only the dedicated synthetic fixture mode retains original HTML and rendered markup. Each design result includes screenshotHash. To require identical output, copy the approved PNG SHA-256 values into web.screenshotHashes as lowercase hex strings in viewport order, one per viewport. This compares exact bytes. Pin fonts, browser version, environment and deterministic fixture data. A changed PNG requires inspection. Leave this setting absent during an intentional redesign until new references have independent approval.

## Performance

For an isolated trusted local HTTP preview, install a reviewed Lighthouse CLI on PATH and explicitly set UPTURN_LIGHTHOUSE=1. Lighthouse starts its own Chrome outside Playwright interception. Restrict network egress separately, including redirects and subresources. It runs mobile defaults with fresh launches, 90 seconds per invocation, 3 samples by default, median score threshold 95. Keep device, CLI, network, preview state and machine load comparable across runs. Synthetic route interception cannot supply Lighthouse with a server. Navigation duration is diagnostic only. Field data is unavailable by default. Supply web.field with source, window and device strings plus nonnegative p75 lcp and inp (milliseconds) and cls (unitless). The values are supplied by the project and their provenance requires review. Use one comparable device cohort and time window per run. Missing measurements block when web.requireField is true. Exceeding 2500 ms, 200 ms or 0.1 respectively warns by default and fails when required. Lab scores do not establish 75th-percentile field LCP, INP or CLS.

## Evidence limits

Viewport IDs end in the zero-based viewport index. Review the associated measurements in the report. Screenshots show initial layout. They do not prove later interaction success. The fixture reviewer is a separate set of deterministic assertions against the source, with no human or model approval. Inspect the original and each step before using it to evaluate a model.

## Repeating the Chrome DevTools handoff

The checked-in report used this alternative test-only path. Use only the non-sensitive workshop HTML. For normal use run the Playwright demo or validate an isolated live preview. The project CLI has no handoff switch.

1. Run `node scripts/demo.mjs --devtools`. Note the PROBE directory. The process waits up to six minutes at each handoff. Locate index.html in the generated .demo/run-* Git root containing that directory. Compute its SHA-256.
2. In an isolated Chrome DevTools tab, emulate a 390 × 844 mobile viewport at scale 1. Navigate to that local file with a unique query per stage. Save the initial PNG as 0.png in the indicated directory. Repeat at desktop 1440 × 900 scale 1 for 1.png.
3. After each screenshot, evaluate the installed node_modules/axe-core/axe.min.js on that fixture only, followed by the async function in [browser-probe.js](../scripts/browser-probe.js). Save its returned observation for that viewport. The script opens the disclosure, so always navigate afresh between measurements.
4. Write a temporary JSON object containing sha (the HTML digest) and views (mobile and desktop observations in order). Atomically rename it to probe.json under the current PROBE directory. Repeat on each new request including final regression. Never copy observations between stages.
5. Compare the gate history, images and digests against the expected sequence. The protocol trusts the local operator. It cannot attest a third-party result. The retained sample predates subsequent improvements to artifact digests and design-guide discovery. The source checkout's absolute path was removed from the shared report.

The standard demo uses Playwright interception and different measurements. Compare the failure sequence rather than expecting identical result IDs or PNG bytes across machines.
