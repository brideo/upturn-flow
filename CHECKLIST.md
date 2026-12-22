# Implementation and release evidence

Local verification on 2026-12-20, macOS, Node 22.23.2, npm 12.2.3. The checkboxes track demonstrated scope. Open checks prevent treating this developer preview as production certified.

## 1 • Discovery

- [x] Read the full implementation contract and intended experience. Record runtime tradeoffs in [ADR 001](docs/architecture/001.md).
- [x] Consult official references and separate vendor documentation, local checks and unverified behavior in [compatibility](docs/compatibility.md) and [standards](docs/standards.md).
- [x] Define authority, data ownership, approval limits and process isolation assumptions in SECURITY.md and ARCHITECTURE.md.

## 2 • Foundation and installation

- [x] Compile strict TypeScript and generate schema version 1 contracts for config, catalogue, compiled plan, responses, checkpoints, findings and reports.
- [x] Exercise ten profile definitions, mixed stacks, protected instructions, dry run, conflicts, drift, symlinks, idempotence, lock integrity and removal. See tests/install.test.mjs and tests/policy.test.mjs.
- [x] Exercise local version update and rollback with a synthetic 0.2.0 bundle and the original CLI. No claim that a second real release exists.
- [ ] Verify real signed release provenance, clean Git checkout and previous-release migrations after a repository and approved revision exist. The root .git path is read-only in this workspace.

## 3 • Working slice

- [x] Capture baseline, two failing candidates, targeted changes, successful third candidate and identical final candidate in real Chrome using the file-fixture probe. [Measurements](examples/evidence/report.md) and [independent inspection](docs/demo-review.md).
- [x] Verify ten PNG dimensions, HTML hashes, recorded gates and final image equality. Check keyboard interaction independently. Source assertions are scripted.
- [x] Exercise standalone validation, assisted write/review/approval round trips, tampered output and JSON/Markdown reports in disposable Git projects.
- [ ] Verify npm run demo using Playwright itself. It blocked at baseline on this host. Shell Chromium bootstrap and loopback server binding were denied. The successful DevTools path uses different capture code.

## 4 • Quality

- [x] Implement scoped assertions, metadata, structured data subset, token and screenshot checks, axe, journeys, explicit links, field p75 policy, Lighthouse median, local token scan and delegated project commands.
- [x] Test status handling, no-progress, repeated candidates, final regression failure, parent depth limits and authority checks. See tests/engine.test.mjs and tests/browser.test.mjs.
- [ ] Measure a real HTTP preview with Playwright and Lighthouse, WebMCP registration and consent tests on a supporting browser, field data provenance and manual accessibility review. No ranking, conformance or user outcome claim.
- [ ] Extend coverage of full HTML conformance, graph relationships and rich-result feature rules beyond the implemented subset. Use project tooling for these where required.

## 5 • Adapters

- [x] Generate native discovery files and universal content. Validate Claude marketplace, plugin and skills with Claude Code 2.1.353. Probe Codex 0.179.0.
- [x] Test the headless protocol with a scripted executable, separate read-only processes, bounded parallelism and strict output parsing. See tests/cli.test.mjs.
- [ ] Run authenticated live model evaluations, check native discovery/version floors across clients and verify vendor-native orchestration. Only Codex and Claude Code expose CLI automation in this release. Native workflow acceleration is optional and user driven.

## 6 • Workflows and CI

- [x] Validate 20 skills, 16 workflows, 11 loop definitions, stack guidance and evaluation cases. Specialist remediation shares the parent cycle.
- [x] Parse three consumer configs and reusable GitHub Actions with pinned actions, restricted permissions and opt-in summary archiving.
- [ ] Execute hosted CI, all workflow variants in real framework repositories, Windows/Linux and Node 24. No hosted run or application dependency installation occurred.

## 7 • Hardening

- [x] Verify subprocess exits, timeout, cancellation, stale locks, stale workspace, altered evidence, scope protection and common redactions.
- [x] Review code independently and fix approval re-entry, repeated-final artifact collision, callback context checks and checkpoint policy comparison.
- [ ] Verify platform process-tree termination, hostile concurrent filesystem changes and isolated deployment controls. Trusted local operators remain required.

## 8 • Distribution

- [x] Verify a clean source copy, locked offline installation, compilation, npm pack, tarball installation, installed executable, consumer lifecycle and same-version refresh with scripts/pack-test.mjs.
- [x] Run FLOW_VALIDATE_CLAUDE=1 npm test with 45 passing tests, zero failures or skips. Test count includes controlled simulations.
- [ ] Confirm registry dependency audit, real release pin, independent transport integrity, licensing and owner approval. No commits, push, publication or deployment.

## 0.1.1 • Project interview

- [x] Validate and install the root marketplace in a disposable Claude Code configuration. Confirm discovery of the manual setup skill and its reference.
- [x] Test Magento and Hyvä discovery with synthetic manifests, read-only previews, idempotence, pending decisions, invalid overrides and saved task criteria in tests/interview.test.mjs.
- [ ] Exercise the conversation with a live Claude Code session. Confirm the user can cancel without edits, revise answers, approve the final diff and resume an incomplete interview from a saved draft.

## 0.1.4 • Clearer interview and competitor review

- [x] Give every interview question one ask and two to four options. Check labels, option counts and advertised totals in tests/discovery.test.mjs.
- [x] Drive the AskUserQuestion menus in live Claude Code sessions with a fictional client, using automated answers. Quick interview and --competitors dry runs saved nothing in the project.
- [x] Review independently and correct conversion rate, band arithmetic, follow-up rules, competitor selection and draft approval.
- [ ] Review competitor sites with a browser tool to confirm visual and mobile notes.
- [x] Refresh one site in a saved competitors.md after approval. All IDs and client decisions survived and no other site changed.

## 0.1.3 • Website discovery

- [x] Choose a skill over an agent. Claude Code documentation withholds AskUserQuestion from subagents. Separate contexts are used only for research and review.
- [x] Check references, approval order, manual-only invocation and both commercial worked examples in tests/discovery.test.mjs. Repeat the clean packaging exercise.
- [x] Simulate consultations with Claude Code 2.1.356 in print mode. A dry run with an unknown margin saved nothing and gave no profit forecast. A full run researched alternatives, reviewed its drafts, saved four documents after approval and reported that Linear was not connected.
- [x] Review independently and correct repeat-purchase payback, missing quick-interview inputs, review order and tracker link recovery.
- [ ] Exercise the interactive question interface, pause and resume from a saved draft, and an alternative save location.
- [ ] Create and link projects in live Jira, Linear and Asana workspaces, including refused permissions, partial failure and a repeated run.
