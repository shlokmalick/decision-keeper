/** Parse the agent's "decisions" input. Accepts a JSON array, {decisions:[...]}, or a fenced code block. */
export function parseDecisionsInput(input) {
  if (Array.isArray(input)) return input;
  let text = String(input || '').trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const parsed = JSON.parse(text);
  if (Array.isArray(parsed)) return parsed;
  if (parsed && Array.isArray(parsed.decisions)) return parsed.decisions;
  if (parsed && typeof parsed === 'object') return [parsed];
  throw new Error('decisions must be a JSON array');
}
