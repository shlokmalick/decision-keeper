const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—', hellip: '…' };

/** Confluence storage format to plain text, keeping line breaks. */
export function htmlToText(html) {
  return String(html || '')
    .replace(/<li[^>]*>/gi, '\n- ')
    .replace(/<br\s*\/?>|<\/(p|h[1-6]|li|tr|div)>/gi, '\n')
    .replace(/<\/t[dh]>/gi, ' | ')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
}

/** Find a Confluence page id or a Jira issue key in a link. */
export function parseSourceUrl(url) {
  const u = String(url || '');
  const pageId = u.match(/\/pages\/(?:[a-z][\w-]*\/)?(\d+)/i)?.[1] || u.match(/[?&]pageId=(\d+)/)?.[1];
  if (pageId) return { pageId };
  const issueKey = u.match(/\/browse\/([A-Z][A-Z0-9_]*-\d+)/i)?.[1] || u.match(/[?&]selectedIssue=([A-Z][A-Z0-9_]*-\d+)/i)?.[1];
  return issueKey ? { issueKey: issueKey.toUpperCase() } : {};
}

/** True if the named person appears in the source text ("unknown" is always fine). */
export function nameIsInSource(name, text) {
  const first = String(name || '').trim().split(/\s+/)[0].toLowerCase();
  if (!first || first === 'unknown') return true;
  return String(text || '').toLowerCase().split(/[^\p{L}\p{N}]+/u).includes(first.replace(/[^\p{L}\p{N}]/gu, ''));
}
