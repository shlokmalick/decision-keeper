# Decision Keeper privacy policy

Last updated: 22 December 2026

Decision Keeper is a Forge app for Jira, Confluence and Rovo, made by an independent developer.

## What the app reads

- The Confluence page or Jira issue that a user asks it to read.
- The text of Jira issues when they are created or updated, to check them against saved decisions.

## What the app saves

- Decisions a user has confirmed: title, decision, reason, date, tags, status, a link to the source, and **the name of the person who made the decision** as written in the source.
- Which issues it has already commented on, and which warnings were marked as reviewed (issue key, decision ID and time).

It does not save Atlassian account IDs, email addresses or full copies of pages and issues.

## Where it is kept

Saved data stays in Atlassian's Forge storage for your site. The app does not send it to any server run by the developer or to other outside services. The chat agent runs on Atlassian Rovo, so chat messages are handled by Atlassian under its own terms.

Technical logs can contain issue keys, decision IDs and error messages. The developer may use them to fix problems.

## Who can see it

Saved decisions are shared across the site. People on your site who can use the app may see them, even if they cannot open the original page. Please do not save decisions that must stay restricted.

## Keeping and deleting data

Decisions are kept while the app is installed. There is no button to delete a single decision yet. A site admin can uninstall the app, after which Atlassian handles the stored data under its Forge data policies.

The data is not sold or used for advertising.

## Contact

Ask a question at https://github.com/shlokmalick/decision-keeper/issues. Issues are public, so please do not include private information.
