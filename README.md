# Upturn Flow

**Set your standards once. Use them every time your AI assistant builds or changes something.**

A rebuilt page can look great on a laptop while the mobile menu no longer opens. A new layout can quietly remove the information search engines use to understand the page. When you work across a whole website, it’s easy to miss a check or forget to explain the same requirement in a new conversation.

Upturn Flow saves those requirements with your project and gives your AI assistant a repeatable way to work. With automated checks enabled, you get evidence of what passed, what failed and what still needs attention.

## One setup per site, one workflow you can reuse

Set up the project once. Tell Claude which design to follow, what must keep working and how you’ll decide when the work is ready.

A **workflow** is a set of steps for a job, like rebuilding a page. A **loop** is what happens when a check fails. Fix the problem, then test again.

You can reuse the same workflow for every page that needs the same kind of work. If 500 pages share one template, start by rebuilding that template once and testing several pages that use it.

## Example: rebuilding a whole website

Imagine a site with a homepage, a directory, hundreds of articles and a contact form. Here’s how you could organise the rebuild.

1. **Check the existing site.** List the templates and important visitor tasks. Pick pages that expose different problems, like a long article title or a directory with no results. Save mobile and desktop screenshots before making changes.
2. **Rebuild one template.** Start with the article layout. Reuse the site’s existing headings, buttons and spacing. Keep the URLs and search information intact.
3. **Test, fix and repeat.** Check the selected articles in a browser and ask a separate reviewer to compare them with the originals. If a long title pushes the menu off screen, fix the shared layout and retest both long and short titles.
4. **Move to the next template.** Once the required checks pass, repeat the same process for the directory, homepage and contact form. If a check can’t run or you reach the agreed limit, stop and record what’s unresolved.
5. **Check the site together.** Revisit the selected pages and test a complete journey from the homepage through the directory to an article and the contact form. If a shared header change broke navigation, fix it and repeat the affected checks before signing off.

**You choose which templates to work on and in what order.** Upturn Flow can manage the checks and retries for each page and audit a list of URLs you supply. This preview doesn’t automatically rebuild an entire site from one command.

[See a real single-page rebuild](examples/evidence/report.md) · [Before](examples/evidence/baseline/0.png) · [After](examples/evidence/final/0.png)

In that scripted Chrome demo, the first two attempts failed. The third fixed the remaining missing form label and passed a fresh round of checks.

## Planning a new website? Start with a consultation

Not sure what to build, or whether it will pay for itself? Run this in your project folder, even an empty one. [Install the plugin](#start-in-claude-code) first.

```text
/upturn-flow:discovery A booking website for my dog grooming business
```

Claude acts as an agency strategist. It asks short questions about your business, customers and money, with choices to pick from. It then studies your competitors' websites, works out how many customers you need to break even and recommends whether to **build, build smaller, test first or wait**.

After you approve, it saves a brief, commercial case, market research, roadmap and a competitor design and feature review in `docs/discovery/`. Refresh the review later with `/upturn-flow:discovery --competitors`. You can also create or link a project in Jira, Linear, Asana or another tracker connected to Claude. [See how the consultation works](docs/discovery.md).

If you don’t see `/upturn-flow:discovery`, update the plugin to **0.1.4** or later and restart Claude Code.

## Start in Claude Code

Install the plugin once. Run these commands one at a time in Claude Code.

```text
/plugin marketplace add brideo/upturn-flow
/plugin install upturn-flow@upturn-flow
```

Open Claude Code in your project folder and start the interview.

```text
/upturn-flow:init
```

Claude looks at the project, asks one question at a time and shows you the proposed changes before saving them. You can rerun the interview to revise your answers or add another workflow.

Try asking Claude to plan the rebuild first.

> Review this site and group the pages by shared layout. Suggest which pages we should test for each layout and what could break. Show me the plan before changing any files.

### Do I need Node.js or npm?

| What you want to use | What you need |
|---|---|
| Website consultation, project interview and specialist skills | Just the plugin. Claude Code installs it from GitHub. |
| `/upturn-flow:run`, with enforced limits and reports | Node.js and npm to [set up the runner](docs/runner.md) |
| Automated browser tests | The runner and [browser tools](docs/browser.md) |

Upturn Flow isn’t published on npm. The `package.json` file is there to build and test the runner.

## Run a workflow inside Claude Code

With the runner configured, type this in Claude Code to choose a workflow.

```text
/upturn-flow:run
```

Or start one directly. Each line below is a separate example.

| What you want to do | Type in Claude Code |
|---|---|
| Rebuild one page | `/upturn-flow:run rebuild-page /articles/welcome` |
| Check the URLs configured for your site | `/upturn-flow:run audit-website /` |
| Run a flow you saved as `rebuild-articles` | `/upturn-flow:run rebuild-articles` |
| Continue a paused run | `/upturn-flow:run --resume RUN_ID` |

Claude checks the scope and permissions, follows the workflow and pauses when it needs independent feedback or your approval. Keep the run ID so you can [continue later](docs/interview.md#continue-a-paused-run). At the end, ask Claude to show you the report and any before-and-after screenshots.

If you don’t see `/upturn-flow:run`, update the plugin to **0.1.2** or later and restart Claude Code.

## Learn more

- [Website consultation](docs/discovery.md)
- [Project interview and example answers](docs/interview.md)
- [Available workflows](docs/interview.md#workflow-catalogue) and [engineering standards](docs/standards.md)
- [Other AI coding assistants](docs/compatibility.md)
- [Developer preview status and limitations](CHECKLIST.md)

## Example workflows

Upturn Flow includes 16 workflows. Audits and reviews only report what they find. The other workflows change files, then fix and retest until the required checks pass or the agreed limit is reached. Automated browser checks and reports need the [runner](docs/runner.md). The specialist skills work in Claude Code without it.

### Rebuild an existing page

Use this when a page needs your current design without losing anything that already works.

```text
/upturn-flow:run rebuild-page /services
```

1. **Record the current page.** Claude saves mobile and desktop screenshots and lists what must survive, like the URL, page facts, the contact form, analytics and consent.
2. **Rebuild it** with your existing buttons, colours and spacing.
3. **Test it** in a browser at both widths for search information, structured data, accessibility and form behaviour.
4. **Get a second opinion.** Separate reviewers check design, content, accessibility and privacy.
5. **Fix and retest** failures, up to your limit.
6. **Check the final version** again before accepting it.

You get before-and-after screenshots, a result for every check and a list of anything unresolved.

### Audit a set of pages

Use this before changing a site you’ve inherited.

```text
/upturn-flow:run audit-website /
```

Claude visits only the pages you approved. It compares titles, canonical URLs, internal links, templates and navigation. Shared problems are grouped, so 40 articles missing a description becomes one template fix. **No files are changed.**

### Fix a bug

Use this when a customer reports that valid discount codes are rejected.

```text
/upturn-flow:run fix-bug
```

Claude confirms what should happen and what happens instead. It reproduces the problem with a failing test, finds the cause and fixes it. Then it checks related cases, like expired, empty and multiple codes. The new test stops the bug from quietly returning.

### Speed up a slow page

```text
/upturn-flow:run optimise-performance /
```

Claude measures the page and ranks what slows it down. It fixes one cause at a time, like an oversized image or a blocking script, and measures again after each change. Content and tracking stay intact. These are lab measurements, not Google’s data from real visitors.

### Check accessibility

```text
/upturn-flow:accessibility Review the booking form labels and keyboard navigation. Report findings without editing files.
```

Automated findings are reported separately from checks a person still needs to do, like testing with a screen reader. Each problem is linked to the relevant WCAG criterion. **No files are changed.**

### Review a pull request

Check out the changes you want reviewed first.

```text
/upturn-flow:run review-pull-request
```

Claude inspects the changes locally for compatibility problems, migration risks and missing tests, citing the changed lines. **It never posts comments, merges or edits.**

### Save your own workflow

Save a workflow with your own name, rules and definition of done. For example, to migrate a Magento store to Hyvä, start the interview.

```text
/upturn-flow:init Migrate the Magento storefront to Hyvä. Follow our design system and preserve SEO, rich results and Core Web Vitals.
```

| Claude asks | Example answer |
|---|---|
| Which part should we migrate first? | One product page. Leave checkout alone. |
| Which design should we follow? | Our approved theme and its colours and spacing. |
| What must still work? | The URL, product options, stock, price, add to cart, consent and tracking. |
| Which checks must pass? | Canonical URLs, product and price data, breadcrumbs, keyboard use and Lighthouse. |
| When should the work stop? | After four attempts or 45 minutes. A person must sign off. |

After you approve the changes, anyone on the team can run the same workflow with the same rules and the same stopping point.

```text
/upturn-flow:run migrate-to-hyva
```

### All workflows

| Type of job | Workflows | Changes files? |
|---|---|---|
| Pages | build-page, rebuild-page, redesign-page | Yes |
| Code | build-feature, fix-bug, refactor-code, upgrade-dependencies | Yes |
| Improvements | optimise-seo, optimise-performance, implement-webmcp | Yes |
| Audits | audit-page, audit-website, accessibility-audit, security-audit | No |
| Reviews | review-code, review-pull-request | No |

Every workflow stops at an agreed limit and never commits, publishes or deploys without your approval. To continue a paused run, use `/upturn-flow:run --resume RUN_ID`.
