# Project tracker guide

The documents remain the source of truth. The tracker holds the work.

## Find what is available

Look at the tools already connected to this session, such as Jira, Linear, Asana, Trello, ClickUp, monday.com, Notion or GitHub. Offer only those you can see, plus keeping the backlog in docs. If tools load on demand, search for them by product name. Do not assume a connection works until a read succeeds.

If the client's tool is not connected, explain that they can connect it through their assistant's connector or MCP settings (`/mcp` in Claude Code) and return later. Offer the backlog in `roadmap.md` for manual entry. Never ask for an API key or password in the conversation, install a connector or change settings.

## Link an existing project

1. Ask for the link or name. Resolve it with a read and confirm the workspace, project and key with the client.
2. Read enough to learn its issue types, required fields and conventions, and look for items that already cover the backlog.
3. Ask whether to only record the link or also add backlog items.

## Create a new project

1. Ask which workspace and team, the project name and who should see it. Check that a project with that name does not already exist.
2. Creating projects often needs administrator rights. If refused, offer to link a project someone else creates. Do not look for another route around the permission.

## Preview and approve

Show the destination, visibility, project description and a table of every item with its type, title and parent. Map phases to the tool's own structure, such as epics, milestones or sections. Say that `roadmap.md` will be updated with the links. Ask **"Create these in the tracker, change something, or leave it in docs?"** and wait. When only linking, show the one line you will add to `roadmap.md` and ask before saving it.

Keep margins, budget, revenue and private remarks out of the tracker unless the client approves that specific content. Other people may have access. Link to the documents only where readers can open them. Do not assign people, set dates, invite members or send notifications unless asked.

## Create once

1. Create the project first, then parents, then children. Put the backlog ID, for example D-01, in each description so a later run can match it.
2. After each success, add the returned key and URL to `roadmap.md` straight away, so an interruption loses nothing. Start with the project. Never construct a URL or claim an item exists without a successful response.
3. If a call fails or times out, search for the item before trying again. On a second failure stop, then list what exists and what is missing. Do not delete anything to tidy up.
4. Finish by reading the project back and comparing it with the approved list.

On a later run, match by recorded link and backlog ID. Add only missing items. Show proposed changes to existing items first, and preserve edits people made in the tracker.
