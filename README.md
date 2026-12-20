# Upturn Flow

**Define. Build. Validate. Repeat.**

Use Upturn Flow in Claude Code to rebuild a page, review a change or fix a bug using your project’s existing standards. Claude can draw on [20 specialist skills](docs/standards.md) covering design systems, accessibility, SEO, security, testing and more. The same skills work with [other coding assistants](docs/compatibility.md).

**Developer preview 0.1.1** · [Project interview](#initialise-a-project) · [Example rebuild](#a-measured-rebuild) · [Workflows](#workflow-catalogue) · [Setup for maintainers](#maintainer-setup) · [Verification status](CHECKLIST.md)

## Start in Claude Code

### Install from GitHub

[brideo/upturn-flow](https://github.com/brideo/upturn-flow) is the Claude Code marketplace. Run these commands one at a time inside Claude Code.

```text
/plugin marketplace add brideo/upturn-flow
/plugin install upturn-flow@upturn-flow
```

Open `/plugin` to check that **upturn-flow** is enabled. If you installed an earlier preview, refresh the marketplace and update the plugin to **0.1.1** or later. Restart Claude Code if the new command is missing.

### Initialise a project

Open Claude Code at the root of the Git project you want to work on. Start the interview with this command.

```text
/upturn-flow:init
```

**Install once, then run the interview in each project.** Claude reads the existing instructions, framework manifests, design sources and test configuration. It summarises what it found and asks one question at a time. You can go back, skip a decision, request a preview or cancel. You don’t need Node.js or npm for the interview or any of the 20 specialist skills.

You can give Claude a starting objective. For example, in `ibuys-hyva` you could enter the following.

```text
/upturn-flow:init Migrate the Magento storefront to Hyvä. Follow our design system and preserve SEO, rich results and Core Web Vitals.
```

**Example interview** · These are illustrative questions and answers, not findings about your repository.

| Claude asks | Example answer |
|---|---|
| Which part should we migrate first? | Start with one configurable product page. Leave checkout alone. |
| Which design source takes precedence? | Use the approved child theme and its existing spacing and colour tokens. |
| What must still work? | Keep the URL, variant selection, stock, price, cart, consent and tracking. |
| Which checks should block acceptance? | Check canonical URLs, visible Product and Offer data, breadcrumbs, keyboard use and Lighthouse. Report field CWV separately. |
| Which preview and tests are safe to use? | Show me the detected commands. I’ll confirm the local URL, test product and writable files. |
| When should the work stop? | Allow four candidates or 45 minutes. Require human sign-off. |

Claude shows the proposed changes before writing anything. Choose **apply**, **revise** or **cancel**. To rehearse without saving, use `/upturn-flow:init --dry-run`.

After approval, the interview saves two kinds of project files.

| File | What it records |
|---|---|
| `upturn-flow.yml` | Shared project settings, approved file scope, design paths, safe checks, budgets and approval policy |
| `.upturn-flow/flows/migrate-to-hyva.json` | Your chosen flow name, base workflow, route, brief, acceptance criteria and pending decisions |

The name is yours to choose. The example uses `rebuild-page` for one existing storefront page. Hyvä and Alpine.js details belong in the project brief. The runner currently uses the Magento, PHP and applicable frontend profiles.

Run `/upturn-flow:init` again to **keep the current setup, revise it or add another flow**. A flow with pending decisions stays a draft. The interview does not start editing application code, run test commands or grant permission to publish.

### Use your saved flow

In a later Claude Code session, try this prompt.

> Read upturn-flow.yml and .upturn-flow/flows/migrate-to-hyva.json. Summarise the remaining decisions and the first page’s acceptance checks. Show me the plan before editing.

For enforced checks, see [runner setup](#maintainer-setup). Once the runner is configured and the project commands have been reviewed, you can ask Claude to run `upturn-flow run migrate-to-hyva --mode assisted --allow-commands`. The runner applies the base workflow’s gates. Written criteria guide reviewers. A criterion needs a configured check to be measured automatically.

### Try a read-only review

With your project open, try a plugin skill directly.

```text
/upturn-flow:accessibility Review the homepage form labels and keyboard navigation. Report findings without editing files.
```

Or ask Claude to combine skills in plain language.

> Use the Upturn Flow accessibility and design-system skills to review our homepage. Find the existing button and form components, then check whether the page reuses them. Report each issue with a file location or browser observation. List anything you couldn’t test. Don’t edit files.

### Rebuild a page with independent checks

For a managed rebuild, first [configure the project and browser checks](#configure-and-run). Then ask Claude Code to coordinate the work.

> Use the Upturn Flow rebuild-page workflow on /services. Capture the existing page at mobile and desktop widths. Preserve the contact form, analytics and URLs. Reuse our design tokens and components. Ask fresh reviewers to check accessibility and SEO. Fix verified failures for up to four iterations, then show me the before-and-after screenshots, final check results and any unresolved issues.

Use `/upturn-flow:init` for setup. Workflow names such as `rebuild-page` and `migrate-to-hyva` are names for the runner or a prompt, not separate slash commands.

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

Skip this section if you only need the [Claude Code plugin](#install-from-github). The following setup is for automated checks, CI and custom team installations.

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

The PATH entry uses the local build without global changes. For a shared installation verify the tarball against an independently trusted digest, install it in a dedicated npm tools directory with `npm install --ignore-scripts /absolute/path/upturn-flow-0.1.1.tgz` and put that directory's node_modules/.bin on PATH. Pin the consumer lockfile. The pack smoke test exercises the installed executable offline using cached locked dependencies.

For a new browser run follow [browser setup](docs/browser.md), then run `npm run demo` in this source directory. Each run uses a new disposable Git project under .demo and prints its report location. Missing prerequisites block the run. The synthetic route skips Lighthouse. The evidence verification command only checks saved measurements.

### Connect an interviewed project to the runner

In the same shell, change to your project root. The terminal command below validates existing configuration and saved flows. The interview itself happens in Claude Code.

```sh
upturn-flow init --dry-run
upturn-flow init
upturn-flow list workflows
upturn-flow doctor
```

The runner creates missing lock and ignore files and preserves existing settings. If your lock pins a previous version, [review the update](#runner-updates-recovery-and-removal) before running a flow. See the [interview file format](skills/init/references/setup.md) for a complete draft.

### Optional project skills and private marketplace

Use this alternative if you need a stack-specific selection. Avoid installing the same skills twice.

In the same shell, change to the root of the Git project whose stack you want to support. Skip `init` if you already connected the runner. Review the detected profiles in `upturn-flow.yml` before installing.

```sh
upturn-flow init
upturn-flow doctor
upturn-flow install --tool claude-code --dry-run
upturn-flow install --tool claude-code
upturn-flow status
```

The installer creates two ways to use the skills.

- **In this project**, Claude Code can discover the skills under `.claude/skills/`. Existing `CLAUDE.md` instructions stay intact. Skip the plugin install here to avoid duplicate skills.
- **In other projects**, share the complete `.upturn-flow/marketplace/` directory, including hidden files. Recipients can follow the [private installation instructions](docs/compatibility.md#claude-private-distribution). The generated plugin contains skills and workflow guidance. It does not bundle the validation runner.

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
upturn-flow update --version v0.1.1 --dry-run
upturn-flow update --version v0.1.1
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
