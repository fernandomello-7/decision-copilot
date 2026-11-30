// Node: "Parse chat response"  (Code node, mode: Run Once for All Items)
// Reads Claude's JSON and, if a task was requested, prepares the Approvals row.

const res = $input.first().json;
if (res.stop_reason === 'max_tokens') {
  return [{ json: { answer: 'The answer was cut off. Please ask a shorter question.', has_task: false } }];
}
const raw = (res.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
const clean = raw.replace(/^```(json)?/i, '').replace(/```$/, '').trim();

let data;
try {
  data = JSON.parse(clean);
} catch (e) {
  return [{ json: { answer: raw || 'I could not build an answer. Please try again.', has_task: false } }];
}

const ROUTE = { 'Engineering': 'Jira', 'Product': 'Jira', 'Delivery': 'Jira', 'Customer Success': 'Trello', 'Finance': 'Trello' };
const t = data.proposed_task;
const now = new Date().toISOString().slice(0, 16).replace('T', ' ');

return [{
  json: {
    answer: data.answer || '',
    has_task: !!t,
    approval_row: t ? {
      id: 'C-' + Date.now().toString().slice(-6),
      created_at: now,
      source_id: 'chat',
      customer: t.customer || '',
      category: 'Chat decision',
      proposed_action: t.proposed_action,
      team: t.team,
      tool: ROUTE[t.team] || 'Trello',
      priority: t.priority || 'Normal',
      escalate: 'FALSE',
      status: 'pending',
      decision_reason: '', decided_by: '', decided_at: '', task_link: '',
    } : null,
  },
}];
