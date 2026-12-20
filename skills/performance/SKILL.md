---
name: performance
description: Use when investigating page speed or comparing rendering budgets.
---

# performance

Repeat controlled Lighthouse runs using identical network, device and cache settings. Trace TTFB, LCP resource priority, responsive image dimensions, font shifts, render blockers, chunk costs, caching and third parties. Change one measured bottleneck at a time.

## Independent review

Compare medians and individual samples with configured budgets. Verify analytics, consent, key tasks and content remain available. Separate field data by device and measurement window.

## Evidence

Attach waterfall and lab runs. Report field p75 against LCP 2.5 s, INP 200 ms and CLS 0.1 or record missing data. Record the candidate revision and exact location of failures. Mark unperformed checks as outstanding.

## Limits

Lab blocking time cannot establish field INP. Avoid comparing incompatible profiles.

[Reference](https://web.dev/articles/vitals) reviewed 2026-12-20.
