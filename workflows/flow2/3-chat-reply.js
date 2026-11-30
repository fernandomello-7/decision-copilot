// Node: "Chat reply"  (Code node, mode: Run Once for All Items)
// The last node: the chat shows the "output" field.
const p = $('Parse chat response').first().json;
const note = p.has_task ? `\n\n_Task ${p.approval_row.id} added to the Approvals queue (pending your approval)._` : '';
return [{ json: { output: p.answer + note } }];
