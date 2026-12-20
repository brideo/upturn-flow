# Claude Code project interview

Open Claude Code at the root of the Git project you want to work on. Start the interview with this command.

```text
/upturn-flow:init
```

**Install once, then run the interview in each project.** Claude reads the existing instructions, framework manifests, design sources and test configuration. It summarises what it found and asks one question at a time. You can go back, skip a decision, request a preview or cancel. You don’t need Node.js or npm for the interview or any of the 20 specialist skills.

You can give Claude a starting objective. For example, in `ibuys-hyva` you could enter the following.

```text
/upturn-flow:init Migrate the Magento storefront to Hyvä. Follow our design system and preserve SEO, rich results and Core Web Vitals.
```

**Example interview** · These are illustrative questions and answers, not findings about your repository.

| Claude asks | Example answer |
|---|---|
| Which part should we migrate first? | Start with one configurable product page. Leave checkout alone. |
| Which design source takes precedence? | Use the approved child theme and its existing spacing and colour tokens. |
| What must still work? | Keep the URL, variant selection, stock, price, cart, consent and tracking. |
| Which checks should block acceptance? | Check canonical URLs, visible Product and Offer data, breadcrumbs, keyboard use and Lighthouse. Report field CWV separately. |
| Which preview and tests are safe to use? | Show me the detected commands. I’ll confirm the local URL, test product and writable files. |
| When should the work stop? | Allow four candidates or 45 minutes. Require human sign-off. |

Claude shows the proposed changes before writing anything. Choose **apply**, **revise** or **cancel**. To rehearse without saving, use `/upturn-flow:init --dry-run`.

After approval, the interview saves two kinds of project files.

| File | What it records |
|---|---|
| `upturn-flow.yml` | Shared project settings, approved file scope, design paths, safe checks, budgets and approval policy |
| `.upturn-flow/flows/migrate-to-hyva.json` | Your chosen flow name, base workflow, route, brief, acceptance criteria and pending decisions |

The name is yours to choose. The example uses `rebuild-page` for one existing storefront page. Hyvä and Alpine.js details belong in the project brief. The runner currently uses the Magento, PHP and applicable frontend profiles.

Run `/upturn-flow:init` again to **keep the current setup, revise it or add another flow**. A flow with pending decisions stays a draft. The interview does not start editing application code, run test commands or grant permission to publish.

## Use your saved flow

In a later Claude Code session, try this prompt.

> Read upturn-flow.yml and .upturn-flow/flows/migrate-to-hyva.json. Summarise the remaining decisions and the first page’s acceptance checks. Show me the plan before editing.

After [runner setup](runner.md), start the saved workflow from Claude Code.

```text
/upturn-flow:run migrate-to-hyva
```

Use `/upturn-flow:run` without arguments to choose a workflow. A saved flow supplies its own route and criteria. Resolve pending decisions with `/upturn-flow:init` before starting.

## Continue a paused run

Replace RUN_ID with the ID Claude reported when the run started.

```text
/upturn-flow:run --resume RUN_ID
```

Claude checks the latest task pack and coordinates the next step. Human approval requires an explicit decision. For a terminal failure or exhausted budget, inspect the report before starting a new run.

## Try a read-only review

With your project open, try a plugin skill directly.

```text
/upturn-flow:accessibility Review the homepage form labels and keyboard navigation. Report findings without editing files.
```

Or ask Claude to combine skills in plain language.

> Use the Upturn Flow accessibility and design-system skills to review our homepage. Find the existing button and form components, then check whether the page reuses them. Report each issue with a file location or browser observation. List anything you couldn’t test. Don’t edit files.

## Rebuild a page with independent checks

For a managed rebuild, first [configure the project and browser checks](runner.md#configure-and-run). Then ask Claude Code to coordinate the work.

> Use the Upturn Flow rebuild-page workflow on /services. Capture the existing page at mobile and desktop widths. Preserve the contact form, analytics and URLs. Reuse our design tokens and components. Ask fresh reviewers to check accessibility and SEO. Fix verified failures for up to four iterations, then show me the before-and-after screenshots, final check results and any unresolved issues.

Use `/upturn-flow:init` for setup. Workflow names such as `rebuild-page` and `migrate-to-hyva` are names for the runner or a prompt, not separate slash commands.

| What you want to do | What you need |
|---|---|
| Ask Claude for specialist guidance or a source review | The plugin or project-local skills |
| Enforce iteration limits, record reviews, resume work and produce a verified report | The project’s configured Upturn Flow runner |
| Check a rendered page and measure lab performance | The runner, a local preview, Playwright, Chromium and Lighthouse |

The runner checks the actual changes independently of Claude’s assessment. A missing required check blocks completion. If you only use the skills, ask Claude to identify which checks it actually ran.

## Workflow catalogue

| Flows | Scope |
|---|---|
| build-page, rebuild-page, redesign-page | New page, preserved baseline or approved visual redesign |
| build-feature, fix-bug, refactor-code, upgrade-dependencies | Implementation and regression tests under project constraints |
| audit-page, audit-website, accessibility-audit, security-audit | Read-only assessment |
| review-code, review-pull-request | Local change review. Check out the intended diff first |
| optimise-seo, optimise-performance, implement-webmcp | Specialist improvement with page regression checks |

All workflows share [20 skills](../docs/standards.md), [11 loop definitions](../loops/) and common gates. Lab performance cannot establish field CWV. Automated checks cannot certify WCAG, search results, AI citations or conversion improvements.
