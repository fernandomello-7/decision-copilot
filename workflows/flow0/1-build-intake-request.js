// Node: "Build intake request"  (Code node, mode: Run Once for All Items)
// Joins the rules, the customer files, the backlog and the new WhatsApp messages into one request.

const MODEL = 'claude-haiku-5-5'; // tests. For the demo and evals use 'claude-sonnet-5-5'

const SYSTEM = "You are the intake triage of Decision Copilot at Relaya. You read customer WhatsApp messages and decide what each one is, who owns it and what should happen next. You recommend; humans approve and reply.\n\nFOR EACH MESSAGE\n- category: exactly one of \"Bug\", \"AI adjustment\", \"Feature request\", \"Billing\", \"Churn risk\", \"Other\".\n  - Bug: the product or platform fails: outages, leads not arriving, double booking, data sent to the wrong person, or wrong data caused by a product limitation already in the backlog (for example prices read from prompt text instead of the price table).\n  - AI adjustment: a change only to the agent's own content, tone, information or flow (for example opening hours, wording), or finishing a setup that Delivery can do without engineering.\n  - Feature request: a capability the product does not have yet, including capabilities that were sold but are not built yet (then set in_sold_scope to \"yes\").\n  - Billing: invoices, charges, payments.\n  - Churn risk: only when the message itself shows it: a threat to cancel, a competitor, a lawyer or a consumer agency. An account's risk level alone is not this category.\n  - Other: questions, thanks, price or cost questions.\n- team and tool: follow Decision Rules \u00a78 exactly. tool is only \"Jira\" or \"Trello\".\n- summary: one sentence, at most 20 words, in English.\n- escalate: true only for the cases in Decision Rules \u00a76; then give escalation_reason. Otherwise false and \"\".\n- in_sold_scope: \"yes\", \"no\" or \"unknown\", checking the Customer Context File. Use \"unknown\" when the account has no context file.\n- linked_item: the Jira key (for example \"REL-9\") of the backlog item this message is about, or null.\n- action_needed: false only when no one needs to do anything (for example a thank-you).\n- proposed_action: one imperative sentence for the owning team. Follow Decision Rules \u00a77: a complaint without a lead or case number means asking for it; a price or cost question is routed to Customer Success and you never propose a price; never call something extra or out of scope if it is in the sold scope.\n- priority: \"Urgent\" when escalate is true, otherwise \"High\", \"Normal\" or \"Low\".\n\nOUTPUT\nReturn JSON only, no markdown, no text before or after, exactly in this shape:\n{\n  \"signals\": [\n    {\n      \"id\": \"S-001\",\n      \"customer\": \"\",\n      \"category\": \"\",\n      \"team\": \"\",\n      \"tool\": \"\",\n      \"summary\": \"\",\n      \"escalate\": false,\n      \"escalation_reason\": \"\",\n      \"in_sold_scope\": \"unknown\",\n      \"linked_item\": null,\n      \"action_needed\": true,\n      \"proposed_action\": \"\",\n      \"priority\": \"Normal\"\n    }\n  ]\n}\nInclude every message exactly once.";

const text = node => {
  const j = $(node).first().json;
  return j.content ?? j.text ?? j.body ?? JSON.stringify(j);
};

const context = [
  ['Customer Portfolio', 'Doc 02 Portfolio'],
  ['Decision Rules', 'Doc 05 Rules'],
  ['Customer Context Files', 'Doc 06 Customers'],
].map(([title, node]) => `<document title="${title}">\n${text(node)}\n</document>`).join('\n\n');

const backlog = $('Jira Backlog').all()
  .map(i => `${i.json.key}: ${i.json.fields?.summary || ''}`)
  .join('\n');

const signals = $('Signals: new').all()
  .map(i => i.json)
  .filter(r => String(r.status || '').toLowerCase() === 'new');

if (signals.length === 0) {
  throw new Error('No rows with status "new" in the Signals tab. Nothing to triage.');
}

const messages = signals
  .map(r => `[${r.id}] ${r.received_at} · ${r.customer} · ${r.author}\n${r.message}`)
  .join('\n\n');

const body = {
  model: MODEL,
  max_tokens: 32000,
  system: SYSTEM,
  messages: [{
    role: 'user',
    content: `<documents>\n${context}\n</documents>\n\n<backlog>\n${backlog}\n</backlog>\n\n<messages>\n${messages}\n</messages>\n\nTriage all ${signals.length} messages. Return JSON only.`,
  }],
};

return [{ json: { body, signal_count: signals.length } }];
