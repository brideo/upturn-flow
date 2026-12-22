# Adapter compatibility • checked 2026-12-20

The matrix describes Upturn Flow integrations. A dash indicates that the integration does not use a feature, regardless of what the vendor may support. D means documented discovery only. P adds local CLI version and help probes. No end-to-end vendor session was verified. Columns cover generated discovery, native acceleration options, and actual coordinator use. Every row supports install/update from the local versioned CLI. Every editor can instead consume assisted task packs.

|Adapter and discovery docs|Repo instructions or workflow|Skill root|Subagents / context|Parallel / native orchestration|Hooks / MCP used|Headless / structured output|Version and evidence|
|---|---|---|---|---|---|---|---|
|[codex](https://developers.openai.com/codex/skills)|Preserve AGENTS.md|.agents/skills|Separate exec per stage|Sequential, no native dependency|– / –|[exec](https://developers.openai.com/codex/noninteractive), text with JSON contract|0.179.0 P|
|[claude-code](https://code.claude.com/docs/en/skills)|Preserve CLAUDE.md, optional local plugin|.claude/skills|Separate print per stage|Optional [dynamic workflows](https://code.claude.com/docs/en/workflows) in native sessions|– / –|[print](https://code.claude.com/docs/en/headless), text with JSON contract|2.1.353 P|
|[cursor](https://cursor.com/docs/context/skills)|[MDC rule](https://cursor.com/docs/context/rules)|.cursor/skills|Manual|–|– / –|–|D, redirect to successor docs|
|[github-copilot](https://docs.github.com/en/copilot/how-tos/use-copilot-agents/coding-agent/create-skills)|[Scoped instructions](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)|.github/skills|Manual|–|– / –|–|D|
|[windsurf](https://docs.windsurf.com/windsurf/cascade/skills)|[Legacy workflow](https://docs.windsurf.com/windsurf/cascade/workflows)|.windsurf/skills|Manual|–|– / –|–|D, legacy Cascade|
|[gemini-cli](https://geminicli.com/docs/cli/using-agent-skills/)|Preserve GEMINI.md|.gemini/skills|Manual|–|– / –|–|D|
|[opencode](https://opencode.ai/docs/skills)|[Command](https://opencode.ai/docs/commands/)|.opencode/skills|Manual|–|– / –|–|D|
|[cline](https://docs.cline.bot/customization/skills)|[Rule](https://docs.cline.bot/customization/cline-rules)|.cline/skills|Manual|–|– / –|–|D|
|[roo-code](https://docs.roocode.com/features/skills)|[Rule](https://docs.roocode.com/features/custom-instructions)|.roo/skills|Manual|–|– / –|–|D, archived docs|
|[universal](https://agentskills.io/specification)|.upturn-flow/INSTRUCTIONS.md|.upturn-flow/skills|Manual|–|– / –|–|Schema 1, local Markdown|

D rows have no verified version floor. Check discovery and enabled features in the target client before relying on them. Some tools also discover .agents or .claude aliases. Select one adapter where possible to avoid duplicate names. Existing rules, user settings, organisation controls and disabled skills may change what loads. Do not weaken policy to resolve these conflicts. Invoke the upturn-flow skill to start an assisted workflow. Supply the task pack manually if discovery fails. Use separate reviewers and disclose shared context. Dynamic workflows are optional for independent read-only analysis where Claude offers them. They cannot certify gates.

Headless requires a preauthenticated, trusted local tool, trusted workspace, PATH and configuration, with reviewed integrations. Each process receives its task on stdin. Codex uses ephemeral sessions and read-only or workspace-write sandbox. Claude uses restricted mode, strict MCP configuration, no session persistence, Read/Glob/Grep, with Edit/Write and acceptEdits only for builders. These flags do not isolate an untrusted project or enforce a narrow per-file allowlist. Use disposable worktrees and restricted environments. No authentication or external model call occurs during install. Doctor detects path hints and probes only Codex/Claude versions.

## Claude Code GitHub marketplace

Add `brideo/upturn-flow` with `/plugin marketplace add brideo/upturn-flow`, then run `/plugin install upturn-flow@upturn-flow`. The repository root is both the marketplace and the plugin. Claude discovers the canonical skills in skills/ directly. The optional generated marketplace below has a different name and filters skills by project profile. See [Claude Code marketplace installation](https://code.claude.com/docs/en/plugins/install).

## Claude private distribution

Install claude-code to generate a self-contained [local marketplace](https://code.claude.com/docs/en/plugin-marketplaces) at .upturn-flow/marketplace. For another trusted client, copy that directory intact and use /plugin marketplace add ./marketplace followed by /plugin install upturn-flow@upturn-private in Claude. Choose local project skills or the plugin to avoid duplicates. Refresh with Claude's own marketplace controls after updating the source. CLI uninstall does not manage personal plugin caches. No marketplace publishing is required.

## Local version changes

Review and verify the new source revision or package independently. Use that CLI with update --version v0.1.1 --dry-run (substitute its exact version), inspect file actions and hashes, then repeat without dry-run. The manifest digest covers installed file hashes, not publisher identity. Reapply the previous verified matching-schema CLI for rollback. If a managed path is retired or the schema changes, first uninstall with the old CLI, migrate explicitly and reinstall. Keep configuration, ignored evidence and existing instructions. Modified or missing managed files block changes. Compare with Git, preserve your edits elsewhere and resolve before retrying. Avoid concurrent writers. File replacements are atomic with best-effort exception rollback. Interruptions may require manual conflict resolution. Treat the committed manifest as trusted input and review it with managed files.

## Local checks

On 2026-12-20, Claude Code 2.1.353 passed strict local plugin validation for the generated marketplace, plugin and .claude/skills directory using the Laravel/React fixture. Run `FLOW_VALIDATE_CLAUDE=1 node --test tests/install.test.mjs` after building to repeat. This validates manifests and skill packaging only. The same tests exercise every adapter's installation, profile filtering, collisions, dirty-repository uninstall and a synthetic two-version update and rollback.

The 0.1.1 local marketplace installed in an isolated Claude Code configuration with 21 skills. The manifest validator listed `upturn-flow:init` and the installed cache included its setup reference. These checks do not exercise a live model conversation, the GitHub download or a listing in Anthropic’s plugin directory.

The 0.1.2 plugin adds `/upturn-flow:run`. An isolated local install loaded 22 skills. A controlled test ran the documented native command with a saved workflow, supplied synthetic review responses and verified final validation on the same run ID. Live Claude reasoning and the GitHub download remain unverified. For existing 0.1.1 runner projects, review the bundle update to 0.1.2 before running.

The 0.1.3 plugin adds `/upturn-flow:discovery`. On 2026-12-23, Claude Code 2.1.356 validated the plugin with 23 skills and ran simulated consultations in print mode with fictional clients and no tracker connected. Writes to a live tracker remain unverified.

The 0.1.4 plugin asks every discovery question through option menus and adds a competitor design and feature review. On 2026-12-23, automated answers drove those menus in live Claude Code dry runs with a fictional client. The menus were not checked by a person in the terminal, and competitor pages were read as text only, so visual and mobile notes remain unverified.
