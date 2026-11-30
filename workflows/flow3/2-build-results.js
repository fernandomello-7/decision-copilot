// Node: "Build results"  (Code node, mode: Run Once for Each Item)
// Receives the item after the task was created (Jira or Trello) or after a rejection,
// and prepares the Approvals update and the Decision Log row.

const d = $('Decisions to process').item.json;   // the original decision for this item
const out = $json;                               // what the previous node returned

let link = '';
if (d.route === 'jira' && out.key) link = `https://relaya-demo.atlassian.net/browse/${out.key}`;
if (d.route === 'trello') link = out.shortUrl || out.url || '';

const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
const approved = d.status === 'approved';

return {
  json: {
    approval_row: {
      id: d.id,
      status: approved ? 'done' : 'closed',
      decided_by: d.decided_by || 'Head of Product',
      decided_at: now,
      task_link: link,
    },
    log_row: {
      date: now,
      decision: `${approved ? 'Approved' : 'Rejected'} ${d.id}: ${d.task_title.replace(/^\[[^\]]+\]\s*/, '')}`,
      options: `Approve or reject the AI proposal for ${d.customer} (${d.category}, signal ${d.source_id})`,
      deciding_criterion: d.decision_reason,
      decided_by: d.decided_by || 'Head of Product',
      link: link || d.source_id,
    },
  },
};
