# Decision Keeper — test instructions for judges

**Install link:** `<paste the installation link from the Developer Console here>`
**Video:** `<paste the YouTube link here>`

## 1. Install (2 minutes)

1. Open the install link above and pick your Atlassian Cloud site.
2. Install for **Jira** first, then **Confluence**. Accept the scopes (read/write Jira work, read Confluence pages, app storage).
3. Rovo must be on for the site (Admin → Rovo / Atlassian Intelligence).

## 2. Load the sample data (2 minutes)

1. In Confluence, create a page and paste the text from [`docs/sample-page.md`](docs/sample-page.md). Publish it.
2. Keep [`docs/sample-issues.md`](docs/sample-issues.md) open: you will create those issues in step 3.

## 3. Five-minute test path

| # | Do this | You should see |
|---|---------|----------------|
| 1 | On the sample page, open **Rovo chat** → choose **Decision Keeper** → click *Extract decisions from this page* | A list of 5 decisions (Redis, no GraphQL, Postgres, LaunchDarkly, iOS 16). The 3 open questions are left out. The agent asks "Save these?" |
| 2 | Reply **yes** | "Saved 5 decision(s)" |
| 3 | In Jira, open any project → sidebar → **Decision Log** | A table of the 5 decisions. Type `database` in the filter: only the Postgres decision stays. |
| 4 | Create issue 1 from `sample-issues.md`: **Add MongoDB for orders** | Within 1–3 minutes a comment appears: "⚠️ Decision Keeper: this may conflict with 'Use Postgres, not MongoDB' decided by Arjun…". The **Decision Keeper** panel on the issue shows a warning. |
| 5 | Create issue 3: **Add dark mode to the settings screen** | No comment. The panel says "No conflicts found". |
| 6 | In Rovo chat ask: *What did we decide about the database and why?* | A short answer naming Arjun, 2026-11-12, the reason, and the page link. |
| 7 | On issue 1, ask Rovo: *Does this issue conflict with any past decision?* | The agent checks the issue and explains the clash with the Postgres decision, with a next step. |
| 8 | In the panel on issue 1 click **Reopen decision** | The decision's status changes to *reopened* in the panel and in the Decision Log; the warning goes away. |

## If something does not show

- The agent is missing from Rovo → make sure Rovo is enabled, then reinstall the app.
- No comment on the issue → wait 3 minutes (Jira events can be slow), then refresh. The comment is posted once per issue and decision.
- The issue panel is hidden → open the issue, click the app icon (shield) under the summary to add the panel.
