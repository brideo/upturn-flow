# Set up the Upturn Flow runner

Skip this section if you only need the [Claude Code plugin](../README.md#start-in-claude-code). The following setup is for automated checks, CI and custom team installations.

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

The PATH entry uses the local build without global changes. For a shared installation verify the tarball against an independently trusted digest, install it in a dedicated npm tools directory with `npm install --ignore-scripts /absolute/path/upturn-flow-0.1.2.tgz` and put that directory's node_modules/.bin on PATH. Pin the consumer lockfile. The pack smoke test exercises the installed executable offline using cached locked dependencies.

For a new browser run follow [browser setup](../docs/browser.md), then run `npm run demo` in this source directory. Each run uses a new disposable Git project under .demo and prints its report location. Missing prerequisites block the run. The synthetic route skips Lighthouse. The evidence verification command only checks saved measurements.

### Connect an interviewed project to the runner

In the same shell, change to your project root. The terminal command below validates existing configuration and saved flows. The interview itself happens in Claude Code.

```sh
upturn-flow init --dry-run
upturn-flow init
upturn-flow list workflows
upturn-flow doctor
```

The runner creates missing lock and ignore files and preserves existing settings. If your lock pins a previous version, [review the update](#runner-updates-recovery-and-removal) before running a flow. See the [interview file format](../skills/init/references/setup.md) for a complete draft.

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
- **In other projects**, share the complete `.upturn-flow/marketplace/` directory, including hidden files. Recipients can follow the [private installation instructions](../docs/compatibility.md#claude-private-distribution). The generated plugin contains skills and workflow guidance. It does not bundle the validation runner.

Review the configuration, `.upturn-flow/lock.json`, ignore rules and managed files before committing. To refresh a shared plugin, regenerate and redistribute the marketplace after updating the bundle. Use Claude Code’s plugin controls to update or remove installed copies. See [marketplace details](../docs/compatibility.md#claude-private-distribution).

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

Start the project's own approved, isolated local preview first. Install Playwright, its Chromium build and Lighthouse per [browser policy](../docs/browser.md). Set UPTURN_LIGHTHOUSE only after isolating network access. The separate Lighthouse process can load page resources.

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

For Codex, substitute `--tool codex`. Supply both authorisations again when resuming headless work. The framework starts separate processes for specialist reviews. Live provider sessions remain unverified. Other tools use assisted execution. See [compatibility and private Claude marketplace](../docs/compatibility.md).

## Runner updates, recovery and removal

Use the independently verified CLI matching the desired version. These commands exercise the current version. Substitute the reviewed target version during an upgrade or rollback.

```sh
upturn-flow update --version v0.1.3 --dry-run
upturn-flow update --version v0.1.3
upturn-flow status
upturn-flow uninstall --dry-run
upturn-flow uninstall
```

The installer compares hashes, refuses unmanaged collisions and blocks modified managed files. Back up changes and reconcile them with Git before retrying. Uninstall retains configuration, lock, ignore rules and evidence. [Rollback details](../docs/compatibility.md#local-version-changes).

| Exit | Meaning and response |
|---|---|
| 0 | Command succeeded. Check the stored state when reading an old report |
| 1 | Validation failed. Inspect the failing gates |
| 2 | Waiting, blocked or invalid input. Check the reason, task pack, tool availability, reviewed commands and preview |
| 3 | Budget exhausted or repeated candidate. Inspect unresolved findings and authorise a new run |
| 130 | Cancelled. Inspect the working tree before starting again |

External changes, a stale lockfile or altered evidence can invalidate a run. Preserve unrelated edits, inspect the reports and rebaseline. No automatic reset, commit, merge, push or deployment occurs.
