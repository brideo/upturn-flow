# Workshop planner evidence review

Independent post-run review by a separate Codex agent on 2026-12-20 of [run e272decb](../examples/evidence/report.md). I inspected stored evidence and fixture source. I did not operate the original browser session or provide human approval.

**Conclusion.** The sample demonstrates two distinct failed candidates followed by successful checks on the same source in candidate 3 and final validation. Its coverage is limited to the scripted fixture.

| Stage | HTML SHA-256 prefix | Blocking results | Observation |
|---|---|---:|---|
| [Baseline](../examples/evidence/baseline/probe.json) | 25134b6b9335 | 8 | Orange button, unlabeled field, missing metadata and invalid JSON-LD |
| [Candidate 1](../examples/evidence/iterations/001/probe.json) | 515ad2930458 | 7 | Design and description restored. Canonical, JSON-LD and input label remain unresolved |
| [Candidate 2](../examples/evidence/iterations/002/probe.json) | 9b5d87b690a4 | 3 | Added canonical and WebPage data. Axe still flags the missing label at both widths and the source review agrees |
| [Candidate 3](../examples/evidence/iterations/003/probe.json) | 9d74f47fbed4 | 0 | Added a visible label associated with the existing input |
| [Final](../examples/evidence/final/probe.json) | 9d74f47fbed4 | 0 | Identical source and viewport images to candidate 3 |

Counts include repeated observations across viewports and scripted reviews. I recomputed all five HTML digests from [fixture files](../examples/demo/), reconstructed each workspace hash using the report's other file records and file modes, and compared each results file with its report round. All matched. Rerunning the four scripted source checks for each candidate reproduced the recorded results. These checks establish internal consistency. The non-HTML workspace files were not independently available in the sample.

## Visual findings

I compared the [mobile baseline](../examples/evidence/baseline/0.png) and [final](../examples/evidence/final/0.png), plus the [desktop baseline](../examples/evidence/baseline/1.png) and [final](../examples/evidence/final/1.png). The rebuilt controls align with the content column and the heading wraps cleanly at both widths. The pine action and paper background follow the [design guide](../examples/demo/design.md). The time and venue remain legible. The empty field in the first two mobile candidates has no visible purpose until the third introduces “Personal reminder”.

All ten PNG headers match the requested 390 × 844 or 1440 × 900 dimensions. Full screenshot SHA-256 digests match between candidates 1 and 2 at each width, consistent with the metadata-only repair. Final mobile and desktop hashes begin with 896097193c42 and 687eb5638923 respectively.

## Remaining gaps

- The report's default localhost port 3000 is a configuration value. Chrome inspected a file fixture with a synthetic loopback canonical. HTTP responses, redirects, indexing, Lighthouse and real-user performance remain unverified.
- The captures show a collapsed disclosure. Probe results report opening it. The source uses a native button but no retained trace establishes keyboard activation, focus handling, closing or typed input retention. Verify these separately before accessibility sign-off.
- Four scripted checks cover a subset of the listed skills. The informational page has no required agent action. No browser WebMCP registration, live AI specialist performance or full WCAG assessment follows from this sample.
- The DevTools handoff trusts locally supplied probe records. Hash agreement and matching PNG dimensions cannot authenticate the capture process. Preserve the capture procedure and use controlled CI for release decisions.

## Follow-up keyboard check

After the review, the coordinator loaded the third candidate directly in Chrome and recorded [five key events](../examples/evidence/keyboard.json). Tab focused the input, typing “a” changed the reminder, Tab moved to the button, Enter opened the disclosure and Space closed it. The input retained its value and the hidden and expanded states agreed. This check was separate from the original loop.

## Repeat run

The coordinator subsequently repeated all five Chrome stages in a second isolated project with the design guide included. The [second report](../examples/repeat/report.md) and [measurements](../examples/repeat/report.json) include per-image digests. scripts/verify-evidence.mjs compares the blocking IDs and HTML digests across runs and checks retained screenshot integrity. The independent review above concerns the first run.
