# Project setup contract

Use one canonical configuration at the Git root and one small preset per objective. Use the same files with or without the optional runner. A preset binds an existing workflow to a brief and acceptance criteria. It cannot introduce shell commands, exceptions, new gates or broader write permissions.

## Configuration

Create upturn-flow.yml only if missing. On a rerun retain local keys, comments, thresholds and command definitions. Show a minimal diff for any explicitly requested edits. A second flow inherits the same settings. If it needs a conflicting policy or wider scope, discuss that change before saving it.

Example for an incomplete Magento migration. Replace every example fact with confirmed project evidence. Quote YAML strings. Keep scope and commands empty until confirmed.

```yaml
schema_version: 1
project:
  name: ibuys-hyva
  profiles: [php, magento]
tools: [claude-code]
scope: []
design: {}
web:
  requiredTypes: [Product, BreadcrumbList]
quality:
  commands: {}
  approval: true
  lighthouse: {performance: 95, runs: 3}
loops:
  max_iterations: 4
  max_duration_minutes: 45
  max_no_progress_iterations: 2
  max_depth: 2
```

- Profiles are generic, php, magento, laravel, javascript, typescript, react, nextjs, inertia and tailwind. Record Hyvä and Alpine specifics in the brief. No invented profile IDs.
- Scope lists exact relative writable files. Use design.instructions, design.components and design.tokens for verified local paths. A remote design reference belongs in the brief without access tokens.
- Use web.base_url for a loopback HTTP(S) origin. Use web.actions entries with selector and expect for focus, Enter and visibility checks. Never submit orders. Use web.preserve for exact visible strings. Use web.requiredTypes only for applicable entities with visible names. Use web.requireField for mandatory real-user evidence. Missing field data must then block. Lab minimum is 95 with at least three runs. Field p75 targets are LCP at most 2500 ms, INP at most 200 ms and CLS at most 0.1. No automatic claim of rich result eligibility or WCAG compliance.
- quality.commands maps each reviewed check name to an argument array, for example a test script might be [npm, test]. A page change requires a safe action or a command named journey. Keep manual review requirements in criteria. Approval is a separate human decision. Never add policy exceptions during setup.

## Named flow

Save .upturn-flow/flows/<id>.json using a unique lowercase hyphenated filename. Do not shadow built-in names. Example draft for an existing product page:

```json
{
  "schema_version": 1,
  "workflow": "rebuild-page",
  "path": "/example-product",
  "brief": "Migrate one Magento product page to the approved Hyvä child theme. Reuse its tokens and components. Leave checkout unchanged.",
  "criteria": [
    "Compare mobile and desktop screenshots against the approved design.",
    "Preserve canonical, price, stock, variant selection and cart behavior.",
    "Check Product offers against visible data and review breadcrumb links."
  ],
  "pending": ["Confirm the product URL, theme file scope, preview and safe test commands."]
}
```

Choose rebuild-page for a page migration, build-page for a new route, audit-page or audit-website for read-only page work, and build-feature, fix-bug, refactor-code or review-code for code work. Other built-ins are redesign-page, optimise-seo, optimise-performance, implement-webmcp, accessibility-audit, security-audit, review-pull-request and upgrade-dependencies. Omit path for code-only flows. Page paths must begin with a single slash and have no query, credentials or fragment. Omit an unknown path and list it in pending. Keep pending nonempty until the user resolves the missing decisions. Never remove a blocker by guessing.

## Verification and handoff

Use the same project files for a later conversation. Suggest “Read .upturn-flow/flows/migrate-to-hyva.json and upturn-flow.yml. Check pending decisions and show me the plan before editing.” Substitute the actual filename. A draft is not ready to run.

If the trusted Upturn Flow runner is already installed, `upturn-flow init --dry-run` validates the setup without running project checks. Offer `upturn-flow init` to create the missing lock and ignore rules only after showing and obtaining approval for those changes. Ask before `upturn-flow doctor` because it probes installed tools and the preview port. A later authorised run uses `upturn-flow run migrate-to-hyva --mode assisted --allow-commands`. Only provide that example when the project's commands have been reviewed. Never start it as part of setup.
