# Website consultation

Use this before a website exists, or before replacing one. It works like a first meeting with an agency and helps you decide whether the site is worth building.

```text
/upturn-flow:discovery A booking website for my dog grooming business
```

Add `--quick` for the eight core questions, or `--dry-run` to see the result without saving anything. You don't need Node.js, the runner or a Git repository. Run it from the folder where the documents should live.

## What happens

1. **Interview.** Claude asks one question at a time about your business, customers, money, market, site and team. Say "I don't know" whenever you need to. You can go back, skip, pause or cancel.
2. **Research.** With your agreement, Claude looks at three to five alternatives your customers might choose and records its sources.
3. **Strategy.** Claude works out your break-even point, positioning, route to customers and smallest useful first version. It recommends **build**, **build smaller**, **test first** or **do not build yet**.
4. **Documents.** A separate reviewer checks the drafts where your assistant supports it. You review the proposed files before they're saved.
5. **Project tracker.** You can create a project, link an existing one or keep everything in docs.

## What you get

| File in `docs/discovery/` | What it answers |
|---|---|
| `brief.md` | What are we building, for whom and why? |
| `commercial-case.md` | How many customers cover the cost, and which guess matters most? |
| `research.md` | What else could customers choose, and where is the gap? |
| `roadmap.md` | What should we test, build and do next? |

These files contain commercial information. Choose another location if your repository is public or its docs folder is published.

## Project trackers

Claude can use Jira, Linear, Asana and similar tools **if you've already connected them**. Check with `/mcp` in Claude Code. It shows you every item before creating anything and asks separately from saving the documents. Creating a project may need administrator rights. If so, link one that already exists.

## Why a skill rather than an agent

A consultation is a conversation. [Claude Code subagents](https://code.claude.com/docs/en/sub-agents) work in a separate context and can't ask you questions, so the interview runs as a skill in your main session. Claude may use separate agents for competitor research and an independent review, which don't need your input.

## Then build it

When you're ready, run `/upturn-flow:init` in the project's Git repository. It reads your brief, so you don't repeat yourself.

Forecasts are arithmetic on your assumptions, not predictions. The method draws on [GOV.UK discovery guidance](https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works), [Nielsen Norman Group on stakeholder interviews](https://www.nngroup.com/articles/stakeholder-interviews/) and [discovery](https://www.nngroup.com/articles/discovery-phase/), and [Product Talk on finding the need behind a request](https://www.producttalk.org/opportunity-solution-trees/).
