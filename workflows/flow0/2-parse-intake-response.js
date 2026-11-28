// Node: "Parse intake response"  (Code node, mode: Run Once for All Items)
// One item per message, with the rows ready for each destination.

const res = $input.first().json;
if (res.stop_reason === 'max_tokens') {
  throw new Error('Claude ran out of tokens before finishing. Raise max_tokens in "Build intake request".');
}
const raw = (res.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
const clean = raw.replace(/^```(json)?/i, '').replace(/```$/, '').trim();

let data;
try {
  data = JSON.parse(clean);
} catch (e) {
  throw new Error('Claude did not return valid JSON. Start of the answer: ' + raw.slice(0, 300));
}

const now = new Date().toISOString().slice(0, 16).replace('T', ' ');
const original = Object.fromEntries($('Signals: new').all().map(i => [i.json.id, i.json]));

// Routing is a fixed rule (Decision Rules §8), so the code applies it, not the AI
const ROUTE = {
  'Bug': ['Engineering', 'Jira'],
  'AI adjustment': ['Delivery', 'Jira'],
  'Feature request': ['Product', 'Jira'],
  'Billing': ['Finance', 'Trello'],
  'Churn risk': ['Customer Success', 'Trello'],
  'Other': ['Customer Success', 'Trello'],
};

return (data.signals || []).map((s, n) => {
  const row = original[s.id] || {};
  [s.team, s.tool] = ROUTE[s.category] || ['Customer Success', 'Trello'];
  const isEvidence = s.category === 'Feature request' && !!s.linked_item;
  // Evidence alone is enough for a plain feature request. But if it was sold and not delivered,
  // or it must escalate, someone still has to act, so it also goes to approval.
  const needsApproval = s.action_needed && (!isEvidence || s.in_sold_scope === 'yes' || s.escalate);

  return {
    json: {
      signal_row: {
        id: s.id,
        status: 'processed',
        category: s.category,
        team: s.team,
        summary: s.summary,
        escalate: s.escalate ? 'TRUE' : 'FALSE',
        processed_at: now,
      },
      timeline_row: {
        date: row.received_at || now,
        customer: s.customer,
        source_id: s.id,
        category: s.category,
        summary: s.summary,
        linked_item: s.linked_item || '',
      },
      approval_row: needsApproval ? {
        id: 'A-' + s.id.replace('S-', ''),
        created_at: now,
        source_id: s.id,
        customer: s.customer,
        category: s.category,
        proposed_action: s.proposed_action + (s.escalate ? ` [ESCALATION: ${s.escalation_reason}]` : ''),
        team: s.team,
        tool: s.tool,
        priority: s.priority,
        escalate: s.escalate ? 'TRUE' : 'FALSE',
        status: 'pending',
        decision_reason: '',
        decided_by: '',
        decided_at: '',
        task_link: '',
      } : null,
      evidence: isEvidence ? {
        issue_key: s.linked_item,
        comment: `Customer signal ${s.id} · ${s.customer} · ${row.received_at || ''}\n${s.summary}\nIn sold scope: ${s.in_sold_scope}\n— Decision Copilot intake.${needsApproval ? ' Follow-up task proposed for approval.' : ' Evidence only; no task created.'}`,
      } : null,
    },
  };
});
