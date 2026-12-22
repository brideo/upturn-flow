# Website consultation

Use this before a website exists, or before replacing one. It works like a first meeting with an agency and helps you decide whether the site is worth building.

```text
/upturn-flow:discovery A booking website for my dog grooming business
```

Add `--quick` for the 15 core questions, or `--dry-run` to see the result without saving anything. You don't need Node.js, the runner or a Git repository. Run it from the folder where the documents should live.

## What happens

1. **Interview.** You get about 25 short questions about your business, customers, money, market, site and team. Each one offers choices written for your business, and you can always type your own answer. Pick "Not sure" or say you don't know whenever you need to. You can go back, skip, pause or cancel.
2. **Competitor research.** Once the interview ends, Claude suggests competitors and you can swap or add some. It studies three to five websites as a customer would, including strong ones outside your area when local sites are thin, then asks which opportunities you want to pursue.
3. **Strategy.** Claude works out your break-even point, positioning, route to customers and smallest useful first version. It recommends **build**, **build smaller**, **test first** or **do not build yet**.
4. **Documents.** A separate reviewer checks the drafts where your assistant supports it. You review the proposed files before they're saved.
5. **Project tracker.** You can create a project, link an existing one or keep everything in docs.

## What you get

| File in `docs/discovery/` | What it answers |
|---|---|
| `brief.md` | What are we building, for whom and why? |
| `commercial-case.md` | How many customers cover the cost, and which guess matters most? |
| `competitors.md` | What do competitor sites look like and offer, and what should we match, do better or leave out? |
| `research.md` | What else do customers do instead, and how do they search? |
| `roadmap.md` | What should we test, build and do next? |

These files contain commercial information. Choose another location if your repository is public or its docs folder is published.

## Use the competitor review later

`competitors.md` is written for whoever designs and builds the site. It compares features side by side, notes design patterns with links and records what you chose and rejected. Backlog items in `roadmap.md` refer to it, and `/upturn-flow:init` reads it when you start building.

Run or refresh just this part at any time:

```text
/upturn-flow:discovery --competitors
```

Claude needs a browser tool, such as Claude in Chrome, to judge how a site looks or works on mobile. Without one it can still review text, features and structure, and marks the visual parts as not seen.

## Project trackers

Claude can use Jira, Linear, Asana and similar tools **if you've already connected them**. Check with `/mcp` in Claude Code. It shows you every item before creating anything and asks separately from saving the documents. Creating a project may need administrator rights. If so, link one that already exists.

## Why a skill rather than an agent

A consultation is a conversation. [Claude Code subagents](https://code.claude.com/docs/en/sub-agents) work in a separate context and can't ask you questions, so the interview runs as a skill in your main session. Claude may use separate agents for competitor research and an independent review, which don't need your input.

## Then build it

When you're ready, run `/upturn-flow:init` in the project's Git repository. It reads your brief and competitor review, so you don't repeat yourself.

Forecasts are arithmetic on your assumptions, not predictions. The method draws on [GOV.UK discovery guidance](https://www.gov.uk/service-manual/agile-delivery/how-the-discovery-phase-works), [Nielsen Norman Group on stakeholder interviews](https://www.nngroup.com/articles/stakeholder-interviews/) and [discovery](https://www.nngroup.com/articles/discovery-phase/), and [Product Talk on finding the need behind a request](https://www.producttalk.org/opportunity-solution-trees/).
