import api, { route } from '@forge/api';
import { adfToText } from './jira.js';
import { htmlToText, parseSourceUrl } from './text.js';

// Everything here runs as the person chatting, so nobody can read a page or issue they have no access to.

async function getJson(res, what) {
  if (!res.ok) throw new Error(`Could not read ${what} (HTTP ${res.status}). Check that it exists and you can open it.`);
  return res.json();
}

async function readPage(id) {
  const res = await api.asUser().requestConfluence(route`/wiki/api/v2/pages/${id}?body-format=storage`, {
    headers: { Accept: 'application/json' },
  });
  const page = await getJson(res, 'the Confluence page');
  return {
    type: 'confluence',
    title: page.title,
    url: `${page._links?.base || ''}${page._links?.webui || ''}`,
    text: htmlToText(page.body?.storage?.value),
  };
}

async function readIssue(key) {
  const headers = { Accept: 'application/json' };
  const [issueRes, infoRes] = await Promise.all([
    api.asUser().requestJira(route`/rest/api/3/issue/${key}?fields=summary,description`, { headers }),
    api.asUser().requestJira(route`/rest/api/3/serverInfo`, { headers }),
  ]);
  const issue = await getJson(issueRes, `issue ${key}`);
  const info = await getJson(infoRes, 'the site address');
  return {
    type: 'jira',
    title: `${issue.key}: ${issue.fields?.summary || ''}`,
    url: `${info.baseUrl}/browse/${issue.key}`,
    text: adfToText(issue.fields?.description),
  };
}

/** Read the page or issue named by a link, or else the one the user is viewing. */
export async function readSource(url, chatContext) {
  const found = parseSourceUrl(url);
  const pageId = found.pageId || (!found.issueKey && chatContext?.confluence?.contentId);
  const issueKey = found.issueKey || chatContext?.jira?.issueKey;
  if (pageId) return readPage(String(pageId));
  if (issueKey) return readIssue(String(issueKey));
  throw new Error('No page or issue found. Open one, or paste its link.');
}
