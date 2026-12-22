# Decision Keeper

Decision Keeper remembers what your team decided, and warns you when new work contradicts it.
A Forge app for Jira + Confluence + Rovo, built for Codegeist 2026 (category: Apps for Software Teams).

## What is in this folder

| Path | What it is |
|------|------------|
| `manifest.yml` | Rovo agent, 4 actions, Jira trigger, issue panel, Decision Log project page, scopes |
| `src/agent/prompt.txt` | The agent's instructions |
| `src/store.js` | Decision storage (`@forge/kvs`), search and conflict scoring |
| `src/jira.js` | Reads issues and posts ADF comments through the Jira REST API |
| `src/index.js` | Action handlers, the issue watcher trigger and UI resolvers |
| `ui/panel.jsx`, `ui/log.jsx` | Issue panel and Decision Log page (Custom UI, React) |
| `ui/theme.css` | The Cyber Lime colours |
| `static/panel`, `static/log` | Built screens. Made by `npm run build`; do not edit by hand |
| `docs/sample-page.md`, `docs/sample-issues.md` | Demo data |
| `JUDGES.md` | Install steps and a 5-minute test path |
| `docs/DEVPOST.md`, `docs/VIDEO-SCRIPT.md` | Submission text and video script |
| `test/` | Unit tests for the scoring logic (`npm test`) |

## Changes from the build kit (checked against developer.atlassian.com on 20 Dec 2026)

- Runtime is `nodejs26.x`. Forge supports Node 22, 24 and 26; Node 20 reached end of life on 30 Apr 2026.
- The agent prompt resource points at its own folder (`src/agent`), so Forge doesn't package all of `src` as a prompt resource.
- The two screens use Custom UI instead of UI Kit, because UI Kit does not allow custom hex colours. Run `npm run build` after changing anything in `ui/`.
- The trigger uses `filter: ignoreSelf: true`, so the app never reacts to its own comments.
- `jira:issuePanel` needs an `icon`; one is in `static/icons`.
- Storage keys use `:` (`dec:…`, `cmt:…`, `rev:…`) and decisions are listed with the `kvs.query()` key-prefix search, so no separate index key is needed.
- Teamwork Graph (Prompt 8) and the MCP server (Prompt 9) are **not built**. Both are optional bonus goals. Add them only after the main flow works end to end.

## Set up and deploy

You need an Atlassian developer site (go.atlassian.com/cloud-dev) with Rovo turned on.

```powershell
npm install -g @forge/cli
forge login
```

`forge login` asks for an API token. Create one yourself at id.atlassian.com/manage/api-tokens.

```powershell
cd "C:\Users\archa\Desktop\sigma web development course\decision-keeper"
npm install
npm run build
forge register
forge lint
forge deploy
forge install
```

`forge register` puts your real app id into `manifest.yml`. For `forge install`, pick your dev site and install for Jira first, then run it again for Confluence. Both share one installation (`app.compatibility`), so decisions saved from Confluence show up in Jira.

Or run `.\ship.cmd`, which does all of these steps in order and stops at the first error. Do not run `forge` from Git Bash on Windows: it finds the wrong `whoami` program and Forge then deletes your saved login.

If PowerShell blocks `npm` or `forge` because scripts are disabled, type `npm.cmd` and `forge.cmd` instead.

While you code, `forge tunnel` reloads changes live. To see errors, run `forge logs -e development --since 15m`.

## Ship (22 Dec)

```powershell
npm run build
forge deploy -e production
```

Then go to Developer Console → your app → Distribution → Start sharing. Copy the installation link into `JUDGES.md` and Devpost.
