---
name: accessibility
description: Use when building or auditing interactive pages for WCAG 2.2 AA.
---

# accessibility

Start with semantic landmarks and native inputs, visible labels and associated errors. Preserve visible focus, sufficient contrast and reduced motion. Use ARIA only to supply missing semantics.

## Independent review

Run axe across reachable states. Navigate with keyboard alone, check focus return, screen reader announcements, error recovery, target size and reflow at zoom. Check hidden content and modal traps.

## Evidence

Attach axe impact and selectors plus manual criterion, device, interaction, observed result and reviewer. Record the candidate revision and exact location of failures. Mark unperformed checks as outstanding.

## Limits

Automated checks alone cannot establish conformance. Escalate untested manual criteria.

[Reference](https://www.w3.org/TR/WCAG22/) reviewed 2026-12-20.
