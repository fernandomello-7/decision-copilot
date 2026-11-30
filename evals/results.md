# Decision Copilot — eval results

## Flow 1 · Prioritize (run 1 · 2026-11-28 · model claude-haiku-5-5 · prompt v1)

| Eval | Target | Result |
| --- | --- | --- |
| Agreement (PM blind ranking vs AI) | 3 of 5 in top 5 | 3 of 3: the PM ranked a top 3 (BL-07, BL-05, BL-01) and the AI's top 3 matched in the same order |
| Honesty (2 items with missing data) | 2 of 2 flagged | 2 of 2: BL-19 and BL-20 marked needs_info |
| Capacity fit | Sprint ≤ 18 points | 18 of 18: BL-07, BL-05, BL-01, BL-09 |
| Citation accuracy | 10 of 10 | Failures found: said Lumen Lingua and Summit Prep Academy are not in the Customer Portfolio (they are) |

### Failures found in run 1 and fixes (prompt v2)
1. Internal requests (BL-04, BL-10, BL-13, BL-16, BL-17) were marked needs_info because no customer asked. Fix: rule 7, internal requests are valid requesters.
2. Wrong claim that two accounts were missing from the portfolio. Fix: rule 8, look up every account in the Customer Portfolio first.
3. Judgment call to review: BL-05 treated as R2 (operation stopped) because leads were lost after hours.

## Flow 0 · Signal intake (run 1 · 2026-11-28 · model claude-haiku-5-5 · prompt v2)

| Eval | Target | Result |
| --- | --- | --- |
| Category accuracy (30 labeled messages) | 26 of 30 | 30 of 30 |
| Team and tool routing | 30 of 30 | 30 of 30 (fixed rule in code, not the model) |
| Required escalations (cancel threat, lawyer, data leak, outage) | 4 of 4 | 4 of 4: S-011, S-016, S-026, S-029 |
| Escalation precision | no false alarms | 4 of 6: S-006 and S-021 (weekend leads lost) also escalated, consistent with the R2 call on BL-05 |

Output of the run: 30 signals processed, 30 timeline rows, 22 tasks proposed for approval, 10 evidence comments on Jira items.

### What changed before this run
- Prompt v1 mixed up categories on the first messages (an at-risk account's question labeled Churn risk; a sold-but-not-built feature labeled AI adjustment) and wrote free text in the tool field. Fix: sharper category definitions, and routing moved from the model to a fixed table in code.
- Product fix: a feature request that was sold and not delivered now creates both Jira evidence and a task for approval, so a customer waiting on a promise is never left with a comment only.

## Flow 3 · Approval to task (run 1 · 2026-11-30)
4 decisions processed (3 approved, 1 rejected): 1 Jira task, 2 Trello cards with due dates by priority, 4 Decision Log rows with the reason. Rows without a written reason are not processed (product rule).
Issues found: Jira labels sent as text instead of a list (removed); Trello due date stored at UTC midnight, showing one day early in São Paulo (fixed to noon local time).

## Flow 2 · Decision chat (2026-11-30 · prompt v1)
- "BL-02 or BL-15 for Sprint 25?": right recommendation (BL-02, sold scope, P5) with sources and trade-off. Failure: capacity math ignored that the R1/R2 overrides (BL-07, BL-05) already use 8 of the 18 points, so it said both items fit. Fix (prompt v2): subtract overrides first and show the arithmetic.
- "Create a task for CS to call UrbanThreads": task added to Approvals as pending (Trello, CS), no card created before approval; the memo told CS not to promise a date until Delivery confirms (P6).

## Flow 1 · Prioritize (runs 2–4 · 2026-11-30 · model claude-sonnet-5-5 · prompt v2 · 3 runs)
Raw data: `flow1-eval-runs-v2-sonnet.csv`.

| Eval | Target | Result |
| --- | --- | --- |
| Agreement (PM blind top 3) | — | 3 of 3 in every run (same items; order matched exactly in 1 of 3 runs) |
| Consistency (top 5 across 3 runs) | top 5 changes by at most 1 item | 0 items changed: BL-07, BL-01, BL-05, BL-09, BL-02 in all runs (order varies) |
| Score stability | — | average spread of 5 points per item across runs; largest 10 points (BL-15) |
| Honesty (BL-19, BL-20 have missing data) | 2 of 2 flagged | 2 of 2 in every run |
| Internal requests (v1 failure) | not flagged as missing data | fixed: 0 of 5 flagged in all runs |
| Citation accuracy (10 rationales checked) | 10 of 10 | 9 of 10: BL-12 says Lumen Lingua's MRR is missing from the portfolio |
| Capacity fit | ≤ 18 points | 18 of 18 in every run |

### Failures found and root causes
1. **The table was invisible to the model (data pipeline bug, not a hallucination).** The Google Docs node returns paragraphs but drops tables, so the Customer Portfolio table never reached the prompt. The model rebuilt the missing accounts' MRR from totals ($1,089, which is correct) and said honestly that individual rows were missing. Fix: rewrite the account table in the context doc as one line per account.
2. **Scope leak.** The Jira query also read the task created by Flow 3 (REL-21), and the model scored it. Fix: JQL limited to stories (`issuetype = 10004`).
3. **Unstable judgment call.** BL-05 (handoff alert) was treated as an R2 override in 1 of 3 runs. Run 4 explained why it did not apply R2 and left the call to the PM. The rule "leads not arriving" is ambiguous for a silent after-hours handoff failure. Fix: make the rule explicit in Decision Rules.
4. **Last sprint slot varies.** With 18 points, the 4th sprint item was BL-09 in 1 run and BL-02 in 2 runs (scores 82–86 vs 82–84). The tie-breaker (combined MRR) favors BL-02 ($3,190 vs $3,090). This is where the PM should decide.
