# Devpost submission — Decision Keeper

**Project name:** Decision Keeper
**Tagline:** Your team's memory for decisions — and its guard
**Category:** Apps for Software Teams
**Bonus prizes:** Best Rovo Agent
**Built with:** forge, rovo, jira, confluence, javascript, react
**YouTube link:** `<paste>`  ·  **Installation link:** `<paste>`
**Screenshots:** Decision Log page · warning comment on a Jira issue · Rovo chat answering with sources

---

## Inspiration
Teams make decisions in meetings and write them in Confluence. A few weeks later someone opens a Jira ticket that quietly undoes one of them. Nobody notices until review, or until production. We wanted the team's past decisions to speak up at the moment new work is planned.

## What it does
Decision Keeper is a Rovo agent for Jira and Confluence.
- **Capture:** open a Confluence page or Jira issue and ask the agent to extract decisions. It lists only real commitments (what, who, when, why, source) and skips open questions. You confirm before anything is saved.
- **Store:** decisions go into a searchable Decision Log, shown as a Jira project page with text and status filters.
- **Guard:** when a Jira issue is created or updated, the app scores it against the log. If it may conflict, it posts one comment naming the decision, its owner, date and source, and the issue panel shows a warning.
- **Ask:** "What did we decide about the database?" returns a short answer with who decided, when, and a link.

## How we built it
Everything runs on Forge:
- `rovo:agent` with a custom prompt and three conversation starters.
- Four `action` modules: *Read source* (GET), *Save decisions* (CREATE), *Search decisions* (GET), *Check conflict* (GET).
- A `trigger` on `avi:jira:created:issue` and `avi:jira:updated:issue` with `ignoreSelf`, so the app never reacts to its own comments.
- `jira:issuePanel` and `jira:projectPage` built with Custom UI (React, our own Cyber Lime theme) and a resolver.
- Forge key-value storage (`@forge/kvs`) for decisions, posted-comment markers and review markers.
- Jira REST API v3 through `api.asApp()`; comments are written in ADF.

## Challenges
- **An agent that guessed.** In our first live test the agent only knew the page title, so it made up decisions and owners. We added a *Read source* action that fetches the real text as the current user, and the save step now rejects any owner who is not named in the source.
- **Two installs, two memories.** Decisions saved from Confluence did not show up in Jira, because each install had its own storage. We moved to one shared installation with `app.compatibility`.
- **Cheap checks.** Automatic checks had to be cheap, so the trigger uses tag and keyword scoring instead of an LLM call, and words its comment as "may conflict". The judgement of whether it is a true contradiction is left to the Rovo agent when someone asks. We also had to stop duplicate comments when Jira sends several update events in a row.

## Accomplishments
A full loop — capture, store, guard, ask — inside the tools teams already use, with no extra AI credits and no data leaving Atlassian.

## What we learned
How Rovo actions pass structured input to Forge functions, how to keep an agent honest ("never invent decisions, names, dates or links"), and how to design a warning that helps instead of nagging: one comment, a clear owner, and a one-click "Reopen decision".

## What's next
Teamwork Graph links between decisions and the work they affect, an MCP server so other AI tools can query the log, decision expiry dates, and a weekly digest of decisions under pressure.

## How it meets the technology requirement
Decision Keeper is built entirely on Atlassian Forge and integrates Jira (trigger, issue panel, project page, REST comments), Confluence (source pages the agent reads) and Rovo (a `rovo:agent` with four `action` modules). Storage is Forge-hosted. No outside services are used.

## Bonus prize evidence (video timestamps)
- Rovo agent extracting decisions: 0:40
- Rovo action saving decisions after confirmation: 1:20
- Rovo action answering with sources: 2:50
- Agent checking a specific issue for conflicts: 3:05
