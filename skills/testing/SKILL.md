---
name: testing
description: Use when reproducing defects or designing regression coverage.
---

# testing

Turn each acceptance condition into an observable result. Reproduce the defect first. Cover boundary logic with units, persistence with isolated integration data and user journeys with role locators and retrying assertions.

## Independent review

Repeat with fresh state, denied access and slow responses. Verify assertions fail for the original defect. Check for fixed sleeps, shared data, skipped tests and snapshots accepted blindly.

## Evidence

Attach exact commands and redacted failing then passing results with browser trace references. Record the candidate revision and exact location of failures. Mark unperformed checks as outstanding.

## Limits

Simulated providers cannot establish live compatibility. Keep tests off production.

[Reference](https://playwright.dev/docs/best-practices) reviewed 2026-12-20.
