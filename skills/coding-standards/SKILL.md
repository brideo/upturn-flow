---
name: coding-standards
description: Use when implementing changes or independently reviewing a diff.
---

# coding-standards

Read repository instructions, manifests and nearest tests. Trace public contracts and dependencies before editing. Extend existing modules with small cohesive changes. Preserve error semantics, observability and compatibility.

## Independent review

Inspect the diff for scope creep, repeated logic, accidental API changes, unsafe defaults or disabled checks. Trace a success and a failure path across boundaries.

## Evidence

Record formatter check, lint, type analysis, build and relevant test outputs with file references. Record the candidate revision and exact location of failures. Mark unperformed checks as outstanding.

## Limits

Run only approved commands. Escalate conflicting requirements and missing tooling.

[Reference](https://playwright.dev/docs/best-practices) reviewed 2026-12-20.
