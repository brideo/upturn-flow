# Local coordinator
[ADR 1](docs/architecture/001.md) selects the runtime. Project config resolves over inferred profiles. A fixed stage interpreter consumes validated plans. One writer hands a fingerprinted snapshot to deterministic checks and independent reviewers. Disk checkpoints support assisted execution without provider sessions. Only full revalidation can finish a build. Keep the source checkout trusted and separate from the target. Local operators own command trust and approval identity. No remote control plane or automatic rollback of user work.

## Runtime boundaries

- core/contracts.ts and core/plan.ts validate the catalogue, compile the fixed stage grammar, assign read/write authority and select specialist work. Source data lives under workflows, profiles, gates, loops and skills.
- core/install.ts and adapters/index.ts prepare managed native files from one skill tree. Inspect previous hashes before changing any managed file. Refuse collisions and roll back completed changes on exceptions.
- core/engine.ts coordinates one candidate at a time. A baseline, each candidate and every final attempt have separate evidence. core/io.ts supplies process limits, locking, redaction and snapshots. core/report.ts renders the same state to JSON and Markdown.
- validators handle browser and local security observations. Configured argv checks delegate to the consumer's existing tools. Missing required tools block progress. Provider output must conform to the response schema and cannot replace a machine result.
- A scripted writer and separate assertions in examples/demo support reproducible checks. The CLI has no option to inject a fake passing validator. The separate demo harness is unsuitable for release enforcement.

See [operator contracts](docs/operations.md) and [trust assumptions](SECURITY.md).
