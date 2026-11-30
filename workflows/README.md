# Workflows

n8n workflows exported from n8n Cloud. Credentials are **not** included: each node only keeps the name of the credential it used, so you create your own on import.

| Folder | n8n workflow | What it does | Trigger |
|---|---|---|---|
| `/` | `00-jira-connection-test.json` | Reads the Jira backlog to check the connection | Manual |
| `flow0/` | `02-signal-intake.json` | Triages new customer WhatsApp messages, logs them, proposes tasks for approval and adds evidence to Jira | Manual |
| `flow1/` | `01-prioritize-backlog.json` | Scores the Jira backlog, writes the AI Score and the rationale to each issue, and logs an eval run | Manual |
| `flow2/` | `04-decision-chat.json` | Answers trade-off questions as a decision memo; task requests go to the Approvals queue | n8n chat |
| `flow3/` | `03-approval-to-task.json` | Turns approved rows into Jira tasks or Trello cards and writes the Decision Log | Manual |

Each folder also has the code of its Code nodes as `.js` files, so you can read the logic without opening n8n.

## Import

1. In n8n: **Create workflow → ⋯ → Import from file**, and pick the `.json`.
2. Open each node with a credential warning and select or create your own credential (Anthropic, Jira, Trello, Google Docs, Google Sheets).
3. Replace the Google Doc IDs, the Google Sheet, the Jira project, the AI Score field (`customfield_10043`) and the Trello list IDs with yours.
