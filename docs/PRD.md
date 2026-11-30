# Decision Copilot — PRD v1

Owner: Fernando Mello · Status: v1 built · Nov 2026

## Problem
Prioritization fails less from missing frameworks than from implicit criteria: when the rules live in people's heads, every decision looks like opinion and gets reopened under pressure. 37% of product professionals name prioritization as one of their biggest challenges (Atlassian, State of Product 2026), and over 60% of prioritization frameworks get overridden by leadership escalations (ProductPlan, 2026).

**Thesis:** if the company's criteria are explicit, applied the same way to every item, and every decision records its reason, priorities become hard to reopen without a real argument.

## Persona and job to be done
**Primary:** a PM or PO at a B2B SaaS (20–200 people) who owns a Jira backlog, answers to leadership and gets constant requests from sales and key accounts.
**Secondary:** Customer Success (needs signals routed and tracked), the engineering team that receives tasks, and leadership (wants to see why something was or wasn't prioritized).

*When I have to decide what goes into the next sprint under pressure from customers and leadership, I want to apply my company's explicit criteria to every item and record why, so that my decision holds and I can defend it in minutes, not meetings.*

## Solution (v1)
**Vision:** PMs, POs and CS make confident decisions because an AI holds the context of the whole company and of each customer, schedules the follow-up work and surfaces insights. Context lives in files, not in a chat.

1. **Customer signal intake:** classify, summarize, escalate and route customer messages, checking each customer's context file.
2. **Prioritize the backlog:** score Jira items 0–100 with a cited rationale and recommend a sprint within capacity.
3. **Approval to action:** AI-proposed tasks wait for PM approval, then become Jira tasks or Trello cards with due dates.
4. **Decision log:** every approval or rejection is logged with its reason.
5. **Decision chat:** "A or B this sprint?" answered with a trade-off memo citing the docs.

**Scoring rubric:** strategic fit 40 · customer impact 30 · principles 15 · effort vs. capacity 15. R1 (compliance) and R2 (operation stopped) are hard overrides. Missing data is flagged, never guessed.

## Success metrics
| Eval | Target |
| --- | --- |
| Agreement with PM's blind ranking | 3 of 5 or more in top 5 |
| Consistency over 3 runs | top 5 changes by at most 1 item |
| Citation accuracy | 10 of 10 |
| Honesty on items with missing data | 2 of 2 flagged |
| Signal classification | 26 of 30 |
| Required escalations | 4 of 4 |

Post-v1 hypotheses (real pilot): time to prioritize a backlog, share of decisions reopened within 2 sprints, PM acceptance rate of AI recommendations.

## Out of scope
RAG over large knowledge bases (v2), MCP access from Claude Desktop (v3), own UI, multi-user login, Slack, real company data, the AI replying to customers.

## Guardrails
No task without PM approval. The AI never makes or logs a decision on its own. No invented data; prices never come from the AI. Keys only in n8n's credential vault; workflows exported without credentials.
