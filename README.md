# Upturn Flow

**Define. Build. Validate. Repeat.**

Use Upturn Flow in Claude Code to rebuild a page, review a change or fix a bug using your project’s existing standards. Claude can draw on [20 specialist skills](docs/standards.md) covering design systems, accessibility, SEO, security, testing and more. The same skills work with [other coding assistants](docs/compatibility.md).

**Developer preview 0.1.0** · [Example rebuild](#a-measured-rebuild) · [Workflows](#workflow-catalogue) · [Setup for maintainers](#maintainer-setup) · [Verification status](CHECKLIST.md)

## Start in Claude Code

### Install from a team marketplace

If your team has shared the generated Upturn Flow marketplace, copy the entire folder into your project as `marketplace/`. Open Claude Code at the project root and run these commands one at a time.

```text
/plugin marketplace add ./marketplace
/plugin install upturn-flow@upturn-private
```

Open `/plugin` to check that **upturn-flow** is enabled. The plugin includes the skills selected for your team’s stack. You can use them in conversation without installing Node.js or the Upturn Flow CLI.

**Setting this up for the first time?** The GitHub repository does not yet include a marketplace manifest. A maintainer can [generate the marketplace](#generate-a-claude-code-marketplace) once and share it. Claude Code 2.1.353 validated the generated manifests and skills locally. Installation in a live Claude session remains unverified.

### Try a read-only review

Paste this into Claude Code with your project open.

> Use the Upturn Flow accessibility and design-system skills to review our homepage. Find the existing button and form components, then check whether the page reuses them. Report each issue with a file location or browser observation. List anything you couldn’t test. Don’t edit files.

### Rebuild a page with independent checks

For a managed rebuild, first [configure the project and browser checks](#configure-and-run). Then ask Claude Code to coordinate the work.

> Use the Upturn Flow rebuild-page workflow on /services. Capture the existing page at mobile and desktop widths. Preserve the contact form, analytics and URLs. Reuse our design tokens and components. Ask fresh reviewers to check accessibility and SEO. Fix verified failures for up to four iterations, then show me the before-and-after screenshots, final check results and any unresolved issues.

Workflow names such as `rebuild-page` describe tasks you can ask Claude to run. This preview does not register a slash command for each workflow.

| What you want to do | What you need |
|---|---|
| Ask Claude for specialist guidance or a source review | The plugin or project-local skills |
| Enforce iteration limits, record reviews, resume work and produce a verified report | The project’s configured Upturn Flow runner |
| Check a rendered page and measure lab performance | The runner, a local preview, Playwright, Chromium and Lighthouse |

The runner checks the actual changes independently of Claude’s assessment. A missing required check blocks completion. If you only use the skills, ask Claude to identify which checks it actually ran.

## Workflow catalogue

| Flows | Scope |
|---|---|
| build-page, rebuild-page, redesign-page | New page, preserved baseline or approved visual redesign |
| build-feature, fix-bug, refactor-code, upgrade-dependencies | Implementation and regression tests under project constraints |
| audit-page, audit-website, accessibility-audit, security-audit | Read-only assessment |
| review-code, review-pull-request | Local change review. Check out the intended diff first |
| optimise-seo, optimise-performance, implement-webmcp | Specialist improvement with page regression checks |

All workflows share [20 skills](docs/standards.md), [11 loop definitions](loops/) and common gates. Lab performance cannot establish field CWV. Automated checks cannot certify WCAG, search results, AI citations or conversion improvements.

## A measured rebuild

The [workshop planner](examples/demo/) starts with an inaccessible field, an off-palette action and broken machine-readable metadata. A scripted writer applied one change set per candidate. Chrome rendered the current HTML at 390 × 844 and 1440 × 900. axe-core and independent source assertions supplied the checks.

| Stage | Observed result | Mobile | Desktop |
|---|---|---|---|
| Baseline | Missing description and canonical, invalid JSON-LD, critical label violation, wrong button color | [Before](examples/evidence/baseline/0.png) | [Before](examples/evidence/baseline/1.png) |
| 1 | Reused the component and palette, added description. Canonical, JSON-LD and label still failed | [Mobile](examples/evidence/iterations/001/0.png) | [Desktop](examples/evidence/iterations/001/1.png) |
| 2 | Canonical and WebPage JSON-LD passed. Label still failed | [Mobile](examples/evidence/iterations/002/0.png) | [Desktop](examples/evidence/iterations/002/1.png) |
| 3 | Linked the visible label. No remaining fixture blockers | [Mobile](examples/evidence/iterations/003/0.png) | [Desktop](examples/evidence/iterations/003/1.png) |
| Final | Fresh checks passed on the same fingerprint | [After](examples/evidence/final/0.png) | [After](examples/evidence/final/1.png) |

Read the [measured report](examples/evidence/report.md), [JSON](examples/evidence/report.json), [repeat run](examples/repeat/report.md), [independent evidence review](docs/demo-review.md) and [keyboard trace](examples/evidence/keyboard.json). The recorded execution used a Chrome DevTools file handoff because shell-launched Chromium was blocked. No live model, HTTP preview, Lighthouse, field CWV or manual WCAG approval was involved. The full Playwright route below needs a browser-capable host.

## Maintainer setup

This section is for the person preparing the plugin, configuring automated checks or running CI. Team members who already have the marketplace folder can [start in Claude Code](#start-in-claude-code).

### Build the local runner

Use Git, Node.js 22.18+ and npm. The verified local environment was macOS with Node 22.23.2 and npm 12.2.3. Clone [brideo/upturn-flow](https://github.com/brideo/upturn-flow) and pin a reviewed commit before distribution. The local smoke test uses a clean source copy and a disposable Git consumer.

From the framework directory run these commands in one shell.

```sh
npm ci --ignore-scripts
npm run build
npm test
node scripts/verify-evidence.mjs
node scripts/pack-test.mjs
npm pack --ignore-scripts
flow_root="$PWD"
export PATH="$flow_root/dist/cli:$PATH"
upturn-flow --version
```

The PATH entry uses the local build without global changes. For a shared installation verify the tarball against an independently trusted digest, install it in a dedicated npm tools directory with `npm install --ignore-scripts /absolute/path/upturn-flow-0.1.0.tgz` and put that directory's node_modules/.bin on PATH. Pin the consumer lockfile. The pack smoke test exercises the installed executable offline using cached locked dependencies.

For a new browser run follow [browser setup](docs/browser.md), then run `npm run demo` in this source directory. Each run uses a new disposable Git project under .demo and prints its report location. Missing prerequisites block the run. The synthetic route skips Lighthouse. The evidence verification command only checks saved measurements.

### Generate a Claude Code marketplace

In the same shell, change to the root of the Git project whose stack you want to support. Run `init` only for a new setup. Review the detected profiles in `upturn-flow.yml` before installing.

```sh
upturn-flow init
upturn-flow doctor
upturn-flow install --tool claude-code --dry-run
upturn-flow install --tool claude-code
upturn-flow status
```

The installer creates two ways to use the skills.

- **In this project**, Claude Code can discover the skills under `.claude/skills/`. Existing `CLAUDE.md` instructions stay intact. Skip the plugin install here to avoid duplicate skills.
- **In other projects**, share the complete `.upturn-flow/marketplace/` directory, including hidden files. Recipients can follow the [plugin instructions](#install-from-a-team-marketplace). The generated plugin contains skills and workflow guidance. It does not bundle the validation runner.

Review the configuration, `.upturn-flow/lock.json`, ignore rules and managed files before committing. To refresh a shared plugin, regenerate and redistribute the marketplace after updating the bundle. Use Claude Code’s plugin controls to update or remove installed copies. See [marketplace details](docs/compatibility.md#claude-private-distribution).

For other assistants, run `upturn-flow list tools` and replace `claude-code` with the desired adapter. Use `universal` for Markdown task packs. The selection `--tool all` uses only configured tools.

## Configure and run

Adapt this example to actual reviewed scripts, paths, design tokens and safe local journeys. Configure at least one project check. No project command runs without `--allow-commands`. The flag authorises the listed programs and all code they invoke. Use an isolated, trusted checkout.

```yaml
schema_version: 1
project: {name: workshop, profiles: [javascript]}
tools: [claude-code]
scope: [src/index.html, src/site.css]
design:
  instructions: docs/design-system.md
  tokens: src/site.css
web:
  base_url: http://127.0.0.1:3000
  preserve: [Workshop planner]
  requiredTypes: [WebPage]
  actions: [{selector: "button[aria-controls=details]", expect: "#details"}]
quality:
  commands:
    tests: [npm, test]
    lint: [npm, run, lint]
  lighthouse: {performance: 95, runs: 3}
  approval: true
loops:
  max_iterations: 4
  max_duration_minutes: 45
  max_no_progress_iterations: 2
  max_depth: 2
```

Start the project's own approved, isolated local preview first. Install Playwright, its Chromium build and Lighthouse per [browser policy](docs/browser.md). Set UPTURN_LIGHTHOUSE only after isolating network access. The separate Lighthouse process can load page resources.

```sh
upturn-flow validate --code --allow-commands --json
export UPTURN_LIGHTHOUSE=1
upturn-flow validate --path / --allow-commands
upturn-flow run rebuild-page --path / --mode assisted --allow-commands
upturn-flow run build-page --path /workshop --brief "Build the approved planner" --allow-commands
upturn-flow run audit-website --url http://127.0.0.1:3000 --allow-commands
```

These are independent examples. Finish one run before starting another on the same files. Build flows require exact writable file paths in scope. Page changes require configured keyboard actions or a project command named journey. A website audit checks the selected URL plus explicit web.paths. Audit and review flows request no edits.

**Assisted and native modes** pause with exit 2. Open the indicated Markdown task pack under .upturn-flow/runs/RUN_ID/task-packs. Give it to the selected tool or independent manual reviewers. Save the requested JSON beside the pack with the same stem, replacing every example value and retaining the challenge. Use a fresh reviewer per role. Manual approvals require a named human. Run `upturn-flow resume RUN_ID --allow-commands` after reviewing the working tree. Repeat until terminal. Inspect `upturn-flow report RUN_ID` or add `--json`. Native mode uses the installed skill to drive this same protocol. Evidence attribution relies on trusted operators.

**Headless mode** is opt-in. In a disposable trusted worktree with a separately authenticated supported client, try the following live evaluation after reviewing its permissions and the project configuration.

```sh
upturn-flow run rebuild-page --tool claude-code --mode cli --path / \
  --max-iterations 5 --allow-provider --allow-commands
```

For Codex, substitute `--tool codex`. Supply both authorisations again when resuming headless work. The framework starts separate processes for specialist reviews. Live provider sessions remain unverified. Other tools use assisted execution. See [compatibility and private Claude marketplace](docs/compatibility.md).

## Runner updates, recovery and removal

Use the independently verified CLI matching the desired version. These commands exercise the current version. Substitute the reviewed target version during an upgrade or rollback.

```sh
upturn-flow update --version v0.1.0 --dry-run
upturn-flow update --version v0.1.0
upturn-flow status
upturn-flow uninstall --dry-run
upturn-flow uninstall
```

The installer compares hashes, refuses unmanaged collisions and blocks modified managed files. Back up changes and reconcile them with Git before retrying. Uninstall retains configuration, lock, ignore rules and evidence. [Rollback details](docs/compatibility.md#local-version-changes).

| Exit | Meaning and response |
|---|---|
| 0 | Command succeeded. Check the stored state when reading an old report |
| 1 | Validation failed. Inspect the failing gates |
| 2 | Waiting, blocked or invalid input. Check the reason, task pack, tool availability, reviewed commands and preview |
| 3 | Budget exhausted or repeated candidate. Inspect unresolved findings and authorise a new run |
| 130 | Cancelled. Inspect the working tree before starting again |

External changes, a stale lockfile or altered evidence can invalidate a run. Preserve unrelated edits, inspect the reports and rebaseline. No automatic reset, commit, merge, push or deployment occurs.

## Further reading

[Product brief](IMPLEMENTATION-BRIEF.md) · [Architecture](ARCHITECTURE.md) · [Configuration, checkpoints and authoring](docs/operations.md) · [CI and stack examples](docs/ci.md) · [Security](SECURITY.md) · [Contributing](CONTRIBUTING.md) · [Changelog](CHANGELOG.md)
