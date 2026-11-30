// Node: "Decisions to process"  (Code node, mode: Run Once for All Items)
// Takes the rows the Head of Product decided in the Approvals tab and prepares each one.
// Only rows with status approved/rejected AND a written reason are processed:
// a decision without a reason is not logged (product rule: every decision records its "why").

const TRELLO_LISTS = {               // Relaya – Team Tasks board
  'Customer Success': '6b0838ff08e0b541cd02e461', // list "CS"
  'Finance': '6b083904608b13e222f4eda3',          // list "Finance"
};
const DUE_DAYS = { Urgent: 1, High: 3, Normal: 7, Low: 14 }; // scheduling rule

const rows = $input.all().map(i => i.json);
const decided = rows.filter(r =>
  ['approved', 'rejected'].includes(String(r.status || '').trim().toLowerCase()) &&
  String(r.decision_reason || '').trim() !== ''
);

if (decided.length === 0) {
  throw new Error('No decided rows with a reason. In Approvals, set status to approved or rejected and write the decision_reason.');
}

return decided.map(r => {
  const status = String(r.status).trim().toLowerCase();
  const due = new Date(Date.now() + (DUE_DAYS[r.priority] || 7) * 86400000).toISOString().slice(0, 10);
  const dueAt = `${due}T15:00:00.000Z`; // 12:00 in São Paulo, so the date never shifts a day
  const route = status === 'rejected' ? 'rejected' : (String(r.tool).toLowerCase() === 'trello' ? 'trello' : 'jira');

  return {
    json: {
      ...r,
      status,
      route,
      due_date: dueAt,
      trello_list_id: TRELLO_LISTS[r.team] || TRELLO_LISTS['Customer Success'],
      task_title: `[${r.id}] ${String(r.proposed_action).replace(/\s*\[ESCALATION:.*\]$/, '').slice(0, 120)}`,
      task_description:
        `Customer: ${r.customer}\nSource signal: ${r.source_id} (${r.category})\nTeam: ${r.team} · Priority: ${r.priority} · Due: ${due}\n\n` +
        `Action: ${r.proposed_action}\n\nApproved by: ${r.decided_by || 'Head of Product'}\nReason: ${r.decision_reason}\n` +
        `— Created by Decision Copilot after PM approval.`,
    },
  };
});
