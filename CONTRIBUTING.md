# Contributing

Read AGENTS.md, the brief and docs/operations.md. Add positive and fail-closed cases for every contract change. Run npm ci --ignore-scripts, npm test, node scripts/pack-test.mjs and the browser demo on a supported host. Review generated schema changes, update the dated compatibility and evaluation evidence, and obtain independent review. Use synthetic fixtures only.

Version the CLI and bundled assets together with semantic versions. Validate a new schema version and provide explicit migration instructions for breaking changes. Build from the reviewed revision and lockfile. Compare two clean builds, archive SHA-512 and lock integrity, test previous-version rollback and require owner approval before creating a release. No public licence has been granted.
