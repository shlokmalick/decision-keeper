# Decision Keeper — test instructions for judges

**Install link:** <https://developer.atlassian.com/console/install/cb1d02aa-0c2a-4dc1-9b82-e5e68c7e8aa0?signature=AYABeKaKoR2MuHDd%2FptMHu6eHQUAAAADAAdhd3Mta21zAEthcm46YXdzOmttczp1cy13ZXN0LTI6NzA5NTg3ODM1MjQzOmtleS83MDVlZDY3MC1mNTdjLTQxYjUtOWY5Yi1lM2YyZGNjMTQ2ZTcAuAECAQB4CxqLTo9l4lqXuFjNim1xJM%2Bp%2F3TVP9xHS2BrU5DRRucB2YKVmKwjG%2BFGpQxjcz6mVgAAAH4wfAYJKoZIhvcNAQcGoG8wbQIBADBoBgkqhkiG9w0BBwEwHgYJYIZIAWUDBAEuMBEEDAzeP9pzST5r7mm%2FRgIBEIA7l1WgmN%2FoOgtV%2BLOYt7aAVippcrcRPO23rYMQddyI3fOLi%2Fv4dQZAaVi0wSVHiytxOzhfcAUDwUMahXYAB2F3cy1rbXMAS2Fybjphd3M6a21zOmV1LXdlc3QtMTo3MDk1ODc4MzUyNDM6a2V5LzQ2MzBjZTZiLTAwYzMtNGRlMi04NzdiLTYyN2UyMDYwZTVjYwC4AQICAHi9bVMAkme4qVQX1fQHo6ePw3H40A7cGfz7yrmSfBWMXgH1iZg5t7qtk7ILwF3nZCz2AAAAfjB8BgkqhkiG9w0BBwagbzBtAgEAMGgGCSqGSIb3DQEHATAeBglghkgBZQMEAS4wEQQMa9RduWvOxY%2BKJEifAgEQgDviaZhYicx2TXfI6%2FY%2FObM9a6QqW4NGK6RzOcU704nXwiIIlWRSwIgcA%2F444iMbDBi4L5%2FXfM3wDfuSbAAHYXdzLWttcwBLYXJuOmF3czprbXM6dXMtZWFzdC0xOjcwOTU4NzgzNTI0MzprZXkvNmMxMjBiYTAtNGNkNS00OTg1LWI4MmUtNDBhMDQ5NTJjYzU3ALgBAgIAeDYASx0XCjkny4iLV6vz%2BKtEGSGT6kdt0QRpkn6D%2FlVEAbZ8zGERrBG8fAELUwd1s0EAAAB%2BMHwGCSqGSIb3DQEHBqBvMG0CAQAwaAYJKoZIhvcNAQcBMB4GCWCGSAFlAwQBLjARBAy0OsxFSI4IL2qEzjUCARCAOwsqHNO81HLAJU9kCCXoTiIWyLj56PybTj5%2FhP9v77nVg2jHtmpAcUsCHDYlCh%2FygKOVUiwdYtMOu4tiAgAAAAAMAAAQAAAAAAAAAAAAAAAAAIga7JCjPhA7%2BIEi8HIKHbH%2F%2F%2F%2F%2FAAAAAQAAAAAAAAAAAAAAAQAAADK4IN9t2V2LSGhp2Hk7OxsFnGXAW1SXMR3tuBFdUz2Tm4uEvHvmlLkmveh0H1V3Qd1QtGokSdWJ6vuwZ5zfIrwzZCk%3D&product=jira&product=confluence>
**Video:** `<paste the YouTube link here>`

## 1. Install (2 minutes)

1. Open the install link above, click **Get app** and pick your Atlassian Cloud site.
2. Jira is selected for you. **Also tick Confluence** on the same screen: the agent needs it to read the sample page. Accept the permissions (read/write Jira work, read Confluence pages, app storage).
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
