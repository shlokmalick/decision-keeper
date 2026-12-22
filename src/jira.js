import api, { route } from '@forge/api';

/** Flatten Atlassian Document Format (or a plain string) into text. */
export function adfToText(node) {
  if (!node) return '';
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(adfToText).join(' ');
  let text = node.text || '';
  if (node.content) text += ' ' + adfToText(node.content);
  return text.trim();
}

/** Summary, description and labels of an issue as one block of text. */
export async function getIssueText(issueKey) {
  const res = await api
    .asApp()
    .requestJira(route`/rest/api/3/issue/${issueKey}?fields=summary,description,labels`, {
      headers: { Accept: 'application/json' },
    });
  if (!res.ok) {
    throw new Error(`Could not read issue ${issueKey} (HTTP ${res.status})`);
  }
  const issue = await res.json();
  const f = issue.fields || {};
  return {
    key: issue.key,
    summary: f.summary || '',
    text: [f.summary, adfToText(f.description), (f.labels || []).join(' ')].filter(Boolean).join('\n'),
  };
}

/** Post one "may conflict" comment in ADF. */
export async function addConflictComment(issueKey, d) {
  const content = [
    { type: 'text', text: '⚠️ Decision Keeper: this may conflict with ' },
    { type: 'text', text: `'${d.title}'`, marks: [{ type: 'strong' }] },
    { type: 'text', text: ` decided by ${d.decidedBy} on ${d.date}.` },
  ];
  if (d.sourceUrl) {
    content.push({ type: 'text', text: ' Source: ' });
    content.push({ type: 'text', text: d.sourceUrl, marks: [{ type: 'link', attrs: { href: d.sourceUrl } }] });
  }
  const body = { body: { type: 'doc', version: 1, content: [{ type: 'paragraph', content }] } };
  const res = await api.asApp().requestJira(route`/rest/api/3/issue/${issueKey}/comment`, {
    method: 'POST',
    headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    throw new Error(`Could not comment on ${issueKey} (HTTP ${res.status}): ${await res.text()}`);
  }
}
