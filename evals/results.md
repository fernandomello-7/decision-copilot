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
