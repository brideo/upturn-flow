---
name: security
description: Use when reviewing data handling, permissions or dependency changes.
---

# security

Trace untrusted inputs to persistence, rendering, outbound requests and logs. Enforce object-level authorisation, server validation, CSRF protection, parameter binding, contextual encoding and destination allowlists. Minimise sensitive data.

## Independent review

Inspect CSP, dependency lock changes, secrets, session checks, agent tools and payment boundaries. Use approved local tests for invalid data and denied access. Never log credentials or transmit private code to scanners.

## Evidence

Record file and line, boundary, consequence, redacted local test and recommended control. Record the candidate revision and exact location of failures. Mark unperformed checks as outstanding.

## Limits

A static review does not cover deployed infrastructure. Avoid intrusive probes.

[Reference](https://owasp.org/www-project-asvs/) reviewed 2026-12-20.
