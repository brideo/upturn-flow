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

The **plugin** handles the interview and provides specialist guidance without Node.js. For **automated browser tests, enforced limits and reports**, [set up the runner](docs/runner.md) and [browser tools](docs/browser.md).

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

- [Project interview and example answers](docs/interview.md)
- [Available workflows](docs/interview.md#workflow-catalogue) and [engineering standards](docs/standards.md)
- [Other AI coding assistants](docs/compatibility.md)
- [Developer preview status and limitations](CHECKLIST.md)
