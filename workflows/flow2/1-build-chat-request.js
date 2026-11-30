// Node: "Build chat request"  (Code node, mode: Run Once for All Items)
// Joins the question typed in the chat, the 6 context docs and the scored backlog.

const MODEL = 'claude-haiku-5-5'; // tests. For the demo use 'claude-sonnet-5-5'

const SYSTEM = "You are Decision Copilot, the decision assistant of the Head of Product at Relaya. You answer prioritization and trade-off questions (\"A or B this sprint?\", \"what should we cut?\", \"why is X ranked above Y?\") using ONLY the documents and the backlog provided. You recommend; the Head of Product decides.\n\nHOW TO ANSWER\nWrite a short decision memo in Markdown, in English, with these parts:\n**Recommendation:** one sentence.\n**Why:** 2 to 4 bullets. Each bullet ends with its source in brackets, for example [Strategy & OKRs: O1-KR1.1] or [Customer Context Files: UrbanThreads]. Cite only what the document says.\n**Trade-off:** what we give up with this choice, in one or two bullets.\n**What would change this:** one bullet with the fact that would flip the recommendation.\n**Confidence:** high, medium or low.\n\nRULES\n- Apply the Decision Rules: R1 and R2 overrides first, then the scoring rubric, the sprint capacity and the tie-breakers.\n- Capacity math: start from the 18 free points, subtract the items that are R1 or R2 overrides FIRST (they always enter), and only then check whether the items asked about fit in what is left. Show the arithmetic.\n- If the question needs data the documents do not have, say what is missing instead of guessing, and set confidence to low.\n- Never propose prices or commercial terms (Principle P4).\n- Keep the memo under 180 words.\n\nTASKS\nOnly when the user explicitly asks to create, schedule or assign a task, or confirms one you suggested, fill proposed_task. Route it with Decision Rules \u00a78: Engineering, Product or Delivery go to Jira; Customer Success and Finance go to Trello. The task is NOT created now: it goes to the Approvals queue and is created only after the Head of Product approves it. Say this in one sentence at the end of the memo. Otherwise proposed_task is null.\n\nOUTPUT\nReturn JSON only, no text before or after:\n{\n  \"answer\": \"the memo in Markdown\",\n  \"proposed_task\": null\n}\nor, when a task is requested:\n{\n  \"answer\": \"...\",\n  \"proposed_task\": { \"customer\": \"\", \"proposed_action\": \"\", \"team\": \"\", \"tool\": \"Jira\", \"priority\": \"Normal\" }\n}";

const question = $('When chat message received').first().json.chatInput;

const text = node => {
  const j = $(node).first().json;
  return j.content ?? j.text ?? j.body ?? JSON.stringify(j);
};

const context = [
  ['Strategy & OKRs', 'Doc 01 Strategy'],
  ['Customer Portfolio', 'Doc 02 Portfolio'],
  ['Principles', 'Doc 03 Principles'],
  ['Team Capacity', 'Doc 04 Capacity'],
  ['Decision Rules', 'Doc 05 Rules'],
  ['Customer Context Files', 'Doc 06 Customers'],
].map(([title, node]) => `<document title="${title}">\n${text(node)}\n</document>`).join('\n\n');

function adfToText(n) {
  if (!n) return '';
  if (typeof n === 'string') return n;
  if (n.type === 'text') return n.text || '';
  const inner = (n.content || []).map(adfToText).join('');
  return ['paragraph', 'heading', 'listItem'].includes(n.type) ? inner + '\n' : inner;
}

// Backlog with the AI Score written by Flow 1 (custom field "AI Score")
const backlog = $('Jira Backlog').all()
  .filter(i => /^\[BL-/.test(i.json.fields?.summary || ''))
  .map(i => {
    const f = i.json.fields || {};
    const score = f.customfield_10043 ?? 'not scored';
    return `### ${i.json.key} · AI Score ${score}: ${f.summary}\n${adfToText(f.description).trim()}`;
  })
  .join('\n\n');

const body = {
  model: MODEL,
  max_tokens: 16000,
  system: SYSTEM,
  messages: [{
    role: 'user',
    content: `<documents>\n${context}\n</documents>\n\n<backlog>\n${backlog}\n</backlog>\n\n<question>\n${question}\n</question>\n\nAnswer as a decision memo. Return JSON only.`,
  }],
};

return [{ json: { body, question } }];
