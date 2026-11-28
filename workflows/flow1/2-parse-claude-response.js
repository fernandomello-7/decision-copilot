// Node: "Parse Claude response"  (Code node, mode: Run Once for All Items)
// Turns Claude's JSON into one n8n item per Jira issue, with the comment text ready.

const res = $input.first().json;
if (res.stop_reason === 'max_tokens') {
  throw new Error('Claude ran out of tokens before finishing. Raise max_tokens in "Build Claude request".');
}
// The answer can start with a "thinking" block; we want the "text" block
const raw = (res.content || []).filter(b => b.type === 'text').map(b => b.text).join('');
const clean = raw.replace(/^```(json)?/i, '').replace(/```$/, '').trim();

let data;
try {
  data = JSON.parse(clean);
} catch (e) {
  throw new Error('Claude did not return valid JSON. Start of the answer: ' + raw.slice(0, 300));
}

const sprint = data.recommended_sprint || {};
const inSprint = new Set(sprint.keys || []);

return (data.items || []).map(it => {
  const b = it.breakdown || {};
  const lines = [
    `AI Score: ${it.score}/100 (Strategic ${b.strategic_fit} · Customer ${b.customer_impact} · Principles ${b.principles} · Effort ${b.effort_fit})`,
    it.override ? `Override: ${it.override} (Decision Rules §1)` : null,
    `Why: ${it.rationale}`,
    `Sources: ${(it.sources || []).join('; ')}`,
    it.needs_info ? `Needs info: ${(it.missing || []).join(', ')} (confidence: low)` : `Confidence: ${it.confidence}`,
    inSprint.has(it.key) ? `Recommended for Sprint 25 (${sprint.total_points} of 18 points).` : null,
    '— Decision Copilot. AI recommendation; the Head of Product decides.',
  ].filter(Boolean);

  return {
    json: {
      key: it.key,
      backlog_id: it.backlog_id,
      score: it.score,
      override: it.override,
      needs_info: it.needs_info,
      in_recommended_sprint: inSprint.has(it.key),
      comment: lines.join('\n'),
      sprint_why: sprint.why,
    },
  };
});
