// Node: "Build Claude request"  (Code node, mode: Run Once for All Items)
// Joins the 6 context docs + the Jira backlog into one request for Claude.

const MODEL = 'claude-sonnet-5-5'; // demo and evals. For cheaper tests use 'claude-haiku-5-5'

const SYSTEM = "You are Decision Copilot, a prioritization assistant for the Head of Product at Relaya. You recommend; the Head of Product decides.\n\nTASK\nScore every backlog item from 0 to 100 using ONLY the rubric and the documents provided. Then recommend which items should enter the next sprint.\n\nSCORING (Decision Rules \u00a72)\n- strategic_fit: 0 to 40 (Strategy & OKRs, including the \"Not doing this quarter\" list)\n- customer_impact: 0 to 30 (MRR and churn risk of requesting accounts, number of requesters, sold scope not yet delivered)\n- principles: 0 to 15 (Principles P1 to P7)\n- effort_fit: 0 to 15 (smaller effort fits better; above 8 points must be split)\n- score = the sum of the four.\n\nRULES\n1. Apply the conflict hierarchy in Decision Rules \u00a71. R1 and R2 are hard overrides: set \"override\" to \"R1\" or \"R2\" and rank those items first, whatever the score. Otherwise \"override\" is null.\n2. Every claim in a rationale must be backed by a source in the format \"Document: section\", for example \"Strategy & OKRs: O1-KR1.1\" or \"Customer Context Files: UrbanThreads\". Cite only what the document actually says.\n3. Missing data (Decision Rules \u00a74): if an item has no requesting customers, no impact or no effort estimate, do NOT invent them. Set \"needs_info\" to true, list what is missing in \"missing\", and set \"confidence\" to \"low\".\n4. Use the tie-breakers in Decision Rules \u00a73.\n5. Recommended sprint: choose items that fit the free engineering capacity in Team Capacity (18 points), honoring overrides first and then score order. Never exceed the capacity. Skip items marked needs_info.\n6. Rationale: at most 2 sentences, plain English, specific (names, numbers).\n7. Internal requests (\"Requested by: Internal: ...\") are valid requesters. Do NOT mark them needs_info for having no customer. Score their customer_impact from the indirect effect on customers described in the documents (at most 15 of 30).\n8. Every account in the Customer Portfolio table has MRR and churn risk, including accounts without a Customer Context File (for example Lumen Lingua and Summit Prep Academy). Look them up in the Customer Portfolio before saying any data is missing.\n\nOUTPUT\nReturn JSON only, no markdown, no text before or after, exactly in this shape:\n{\n  \"items\": [\n    {\n      \"key\": \"REL-1\",\n      \"backlog_id\": \"BL-01\",\n      \"score\": 0,\n      \"breakdown\": { \"strategic_fit\": 0, \"customer_impact\": 0, \"principles\": 0, \"effort_fit\": 0 },\n      \"override\": null,\n      \"rationale\": \"\",\n      \"sources\": [\"\"],\n      \"needs_info\": false,\n      \"missing\": [],\n      \"confidence\": \"high\"\n    }\n  ],\n  \"recommended_sprint\": { \"keys\": [\"\"], \"total_points\": 0, \"why\": \"\" }\n}\nInclude every backlog item exactly once in \"items\".";

const docs = [
  ['Strategy & OKRs', 'Doc 01 Strategy'],
  ['Customer Portfolio', 'Doc 02 Portfolio'],
  ['Principles', 'Doc 03 Principles'],
  ['Team Capacity', 'Doc 04 Capacity'],
  ['Decision Rules', 'Doc 05 Rules'],
  ['Customer Context Files', 'Doc 06 Customers'],
];

const context = docs
  .map(([title, node]) => {
    const j = $(node).first().json;
    const text = j.content ?? j.text ?? j.body ?? JSON.stringify(j); // works whatever the field is called
    return `<document title="${title}">\n${text}\n</document>`;
  })
  .join('\n\n');

// Jira can return the description as text (API v2) or as a rich-text object (API v3)
function adfToText(n) {
  if (!n) return '';
  if (typeof n === 'string') return n;
  if (n.type === 'text') return n.text || '';
  const inner = (n.content || []).map(adfToText).join('');
  return ['paragraph', 'heading', 'listItem'].includes(n.type) ? inner + '\n' : inner;
}

const issues = $input.all().map(i => ({
  key: i.json.key,
  summary: i.json.fields?.summary || '',
  description: adfToText(i.json.fields?.description).trim(),
}));

const backlog = issues
  .map(b => `### ${b.key}: ${b.summary}\n${b.description}`)
  .join('\n\n');

const body = {
  model: MODEL,
  max_tokens: 32000, // room for the model's thinking + the JSON answer
  system: SYSTEM,
  messages: [{
    role: 'user',
    content: `<documents>\n${context}\n</documents>\n\n<backlog>\n${backlog}\n</backlog>\n\nScore all ${issues.length} backlog items. Return JSON only.`,
  }],
};

return [{ json: { body, item_count: issues.length } }];
