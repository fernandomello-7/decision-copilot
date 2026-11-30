# Relaya — Decision Rules

As of: November 26, 2026 · Owner: Head of Product. When these rules conflict with any other document, these rules win.

## 1. Conflict hierarchy (higher wins)

- **R1** Security, privacy (LGPD, GDPR) and compliance.
- **R2** Incident that stops a customer's operation.
- **R3** Customer with high churn risk (see Customer Portfolio).
- **R4** Current-quarter OKR.
- **R5** Request from several customers.
- **R6** Request from a single customer.

R1 and R2 are hard overrides: they rank above any other item, whatever the score. R3 to R6 feed the scores below.

Clarification (Head of Product, Nov 30, 2026): R2 applies only when the agent is down or leads do not reach Relaya at all. A silent after-hours handoff failure (leads are captured but no human is notified) is a high-priority bug scored normally, not an override.

## 2. Scoring rubric (0 to 100)

| Criterion | Weight | Source document |
| --- | --- | --- |
| Strategic fit (OKRs, "not doing" list) | 40 | Strategy & OKRs |
| Customer impact (MRR and churn risk of requesting accounts, number of requesters, sold scope not yet delivered) | 30 | Customer Portfolio, Customer Context Files |
| Principles alignment | 15 | Principles |
| Effort vs. capacity (smaller fits better; above 8 points must be split) | 15 | Team Capacity |

## 3. Tie-breakers

1. Higher combined MRR of requesting accounts.
2. Lower effort.
3. Earlier renewal date among requesting accounts.

## 4. Missing data

If an item has no requesting customers, no impact or no effort estimate, do not guess. Set `needs_info` to true, say what is missing, score on the data available and mark confidence as low.

## 5. What the AI does alone and what needs approval

| AI action | Alone | Needs approval |
| --- | --- | --- |
| Classify and summarize a customer message | Yes | |
| Suggest a priority with rationale | Yes (recommendation only) | |
| Add evidence as a comment on an existing backlog item | Yes | |
| Create a task in Jira or Trello | | Yes |
| Propose a change to an agent's prompt | | Yes (never applies it) |
| Reply to the customer | Out of scope in v1: humans reply | |

## 6. Escalate to a human immediately when

- The customer threatens to cancel or mentions a competitor.
- The customer mentions a lawyer, legal action or a consumer protection agency.
- There is a possible data leak, such as a message or payment link sent to the wrong person.
- An incident stops the customer's operation (agent down, messages or leads not arriving).

Escalation means: proposed task with priority "Urgent" and `escalate` set to true.

## 7. Operating rules for customer signals

- A complaint without a lead or case number: the proposed action is to ask for the number, and to ask the customer to always send it.
- Before calling a request "out of scope" or "paid extra", check the sold scope in the Customer Context File (Principle P5).
- Price or cost questions: never propose a price (Principle P4). Route to Customer Success.
- One message to the customer per issue, only after the cause is confirmed (Principle P6). Humans send it.

## 8. Routing

| Category | Team | Tool |
| --- | --- | --- |
| Bug | Engineering | Jira |
| AI adjustment | Delivery | Jira |
| Feature request | Product | Jira (evidence on an existing item, or a new item proposal) |
| Billing | Finance | Trello, list "Finance" |
| Churn risk | Customer Success | Trello, list "CS" |
| Other | Customer Success | Trello, list "CS" |

## How to cite

Use "Decision Rules: R1", "Decision Rules: §7", and so on.
