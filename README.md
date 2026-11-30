# Decision Copilot

**An AI copilot that helps product managers prioritize with the company's explicit criteria, explains every score with its source, and turns customer signals into approved tasks. AI recommends; the PM decides.**

▶️ **5-minute demo:** [watch the video](https://drive.google.com/file/d/1f-G6u9W0DPZUpsHdFEPv_Bhg48uZdt4C/view)
Built with n8n, the Claude API, Jira, Trello and Google Workspace, on a fictional B2B SaaS called Relaya.

---

## The problem

Prioritization rarely fails for lack of frameworks. It fails because the criteria live in people's heads, so every decision looks like an opinion and gets reopened under pressure.

- 37% of product professionals name prioritizing features or initiatives as one of their biggest challenges ([Atlassian, State of Product 2026](https://www.uxdesigninstitute.com/blog/?p=13232)).
- Over 60% of prioritization frameworks get overridden by leadership escalations ([ProductPlan, State of Product Management 2026](https://www.productplan.com/learn/product-management-benchmarks/)).
- Implicit criteria make decisions feel subjective and easy to reopen ([Product-Led Alliance](https://www.productledalliance.com/4-prioritization-challenges-facing-product-leaders/)).

I lead delivery at a B2B AI company. Most of my week goes to the same loop: read customer messages, work out what each one really is, check what was sold, decide what goes first, and make sure the right team does it. Decision Copilot is the system I would want for that loop.

**Product principle:** nothing important lives only in a chat. Strategy, rules, customer context and every decision are written down where people and the AI can read them.

## What it does

1. **Signal intake.** Reads customer WhatsApp messages (simulated in a sheet), checks each customer's context file, and classifies them (bug, AI adjustment, feature request, billing, churn risk, other). It summarizes each message, flags escalations, logs it on the customer's timeline and proposes a task for the right team. Feature requests become evidence on the matching Jira item.
2. **Backlog prioritization.** Scores the Jira backlog from 0 to 100 against the company's rubric (strategy 40, customer impact 30, principles 15, effort 15) and its conflict hierarchy. It writes the score to a Jira field and the rationale, with sources, as a comment, then recommends a sprint that fits capacity.
3. **Approval to action.** Every task the AI proposes waits in an approval queue. Once the PM approves it with a reason, it becomes a Jira task (Engineering, Product, Delivery) or a Trello card with a due date (Customer Success, Finance). The decision goes to a Decision Log.
4. **Decision chat.** Answers questions like "BL-02 or BL-15 for Sprint 25?" with a short memo: recommendation, reasons with sources, trade-off, what would change the call, and confidence. Tasks requested in the chat go to the approval queue too.
5. **Metrics.** Signals by customer and category, signals by team, approval rate and escalations, updated automatically.

**Guardrails:** no task is created without PM approval. The AI never decides or logs a decision on its own. Missing data is flagged, not invented. Prices never come from the AI. Routing to teams is a fixed rule in code, not a model guess.

## How it works

```mermaid
flowchart LR
    subgraph Context["Company context (Google Docs)"]
        D["Strategy & OKRs · Customer portfolio · Principles<br/>Team capacity · Decision rules · Customer context files"]
    end
    S["Customer messages<br/>(Signals sheet)"] --> F0["Flow 0<br/>Signal intake"]
    J[("Jira backlog")] --> F1["Flow 1<br/>Prioritize"]
    Q["PM question<br/>(chat)"] --> F2["Flow 2<br/>Decision chat"]
    D --> F0 & F1 & F2
    F0 -- "evidence comment" --> J
    F0 -- "proposed tasks" --> A["Approvals queue"]
    F2 -- "requested tasks" --> A
    F1 -- "AI Score + rationale" --> J
    A -- "PM approves with a reason" --> F3["Flow 3<br/>Approval to task"]
    F3 --> JT["Jira task"] & TC["Trello card + due date"] & L["Decision Log"]
```

Every flow follows the same pattern: **trigger → read context → build the prompt → Claude returns fixed-format JSON → code validates and routes → write to the destination.** The model does the judgment (category, score, rationale). Code does the rules (routing, capacity, due dates, approvals).

| Flow | Trigger | Model | Writes to |
| --- | --- | --- | --- |
| 0 · Signal intake | Manual (new rows in Signals) | Claude Haiku | Signals, Customer Timeline, Approvals, Jira comments |
| 1 · Prioritize | Manual | Claude Sonnet | Jira "AI Score" field and comments |
| 2 · Decision chat | n8n chat | Claude Haiku | Chat reply, Approvals |
| 3 · Approval to task | Manual (decided rows) | — (no AI) | Jira, Trello, Approvals, Decision Log |

## Evals

The AI is measured, not trusted. Full results, raw data and fixes are in [`/evals`](evals/results.md).

| Eval | Target | Result |
| --- | --- | --- |
| Agreement with the PM's blind top 3 | — | **3 of 3** in all 3 runs |
| Top 5 consistency across 3 runs | at most 1 item changes | **0 items changed** |
| Honesty: 2 items with missing data | 2 of 2 flagged | **2 of 2** in every run |
| Citation accuracy (10 rationales checked by hand) | 10 of 10 | **9 of 10** |
| Signal classification (30 labeled messages) | 26 of 30 | **30 of 30** |
| Required escalations (cancellation threat, lawyer, data leak, outage) | 4 of 4 | **4 of 4** |
| Sprint fits capacity | ≤ 18 points | **18 of 18** in every run |

### What failed, and what I changed

- **The model was not hallucinating; it could not see a table.** The one citation error said a customer's MRR was missing. The cause was in data ingestion: the Google Docs node drops tables, so the customer portfolio table never reached the prompt. The model rebuilt the missing figure from the totals and said honestly that the rows were missing. Fix: one line per account in the context doc.
- **Internal requests were treated as missing data** (prompt v1: 5 items wrongly flagged). Fixed in v2.
- **Scope leak:** prioritization also scored a task created by Flow 3. Fixed by limiting the Jira query to stories.
- **An ambiguous rule produced an unstable call.** One item was treated as an "operation stopped" override in 1 of 3 runs. As Head of Product I clarified the rule (a silent after-hours handoff failure is a high-priority bug, not an override) and logged the decision.
- **Capacity math in the chat** ignored that the overrides already use 8 of 18 points. Fixed with an explicit rule to subtract overrides first and show the arithmetic.
- **First intake prompt mixed up categories** and wrote free text in the routing field. Fixed with sharper definitions, and by moving routing from the model to code.

## Limitations

- Fictional company and data (8 accounts, 20 backlog items, 30 messages). There are no real users yet.
- WhatsApp is simulated with a sheet. Flows run manually, not on a schedule.
- All context goes whole into the prompt. That works at this size; a real knowledge base needs retrieval.
- Single user, no access control. Google Sheets is the state store.

## Roadmap

- **v2:** retrieval over a larger knowledge base (RAG on Supabase); real WhatsApp intake via webhook; scheduled runs.
- **v3:** use it from Claude Desktop through MCP; a pilot with a real PM's anonymized backlog.
- Next eval: ask PMs to rank the same backlog and compare with the AI.

## Repository

```
/sample-data   Relaya's fictional context docs, backlog CSV for Jira, customer messages
/prompts       System prompts for intake, prioritization and the decision chat
/workflows     n8n workflows (exported without credentials) and the code of each Code node
/evals         Eval results, labeled messages and raw eval runs
/docs          One-page PRD
```

## Run it yourself

1. Create free accounts: n8n Cloud, Anthropic API, Jira (Scrum project with a number field "AI Score"), Trello, Google Drive.
2. Upload `/sample-data/context/*` to Google Drive as Google Docs, and `relaya-workspace.xlsx` as a Google Sheet.
3. Import `sample-data/backlog-jira.csv` into Jira.
4. Import the workflows from `/workflows` into n8n and create your own credentials (none are included).
5. Replace the document IDs, sheet and Trello list IDs in the nodes with yours, then run Flow 0, Flow 1, approve a few rows, and run Flow 3.

## About

Built by **Fernando Mello**, Head of Delivery at a B2B AI company, formerly a lawyer and legaltech founder. Certified ScrumMaster®. I am moving into product management and building in public.
[LinkedIn](https://www.linkedin.com/in/fernando-mello-a3b3732a5/)

Feedback is welcome: what keeps your priority decisions from being reopened every week?
