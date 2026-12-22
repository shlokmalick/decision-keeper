import { kvs, WhereConditions } from '@forge/kvs';

/**
 * @typedef {Object} Decision
 * @property {string} id
 * @property {string} title
 * @property {string} decision
 * @property {string} rationale
 * @property {string} decidedBy
 * @property {string} date        YYYY-MM-DD
 * @property {string} sourceUrl
 * @property {string} sourceType  "confluence" | "jira" | "other"
 * @property {string[]} tags
 * @property {string} status      "active" | "reopened" | "superseded"
 */

const DEC_PREFIX = 'dec:';
const COMMENT_PREFIX = 'cmt:';
const REVIEW_PREFIX = 'rev:';
const PAGE_SIZE = 20;

export const STATUSES = ['active', 'reopened', 'superseded'];

const STOP_WORDS = new Set(
  ('a an and are as at be by for from has have in is it its of on or that the this to was we were will with ' +
    'not no do does did should would could can add use using new our us you your into about over than then ' +
    'what which when who why how all any also just more most some such only own same so too very set let get make')
    .split(' ')
);

/** Lower-case words of 3+ letters, minus stop words. */
export function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .split(/[^a-z0-9+#.]+/)
    .map((w) => w.replace(/^\.+|\.+$/g, ''))
    .filter((w) => w.length >= 3 && !STOP_WORDS.has(w));
}

function normalize(text) {
  return String(text || '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function newId() {
  return `dec-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function sourceTypeOf(url) {
  const u = String(url || '').toLowerCase();
  if (u.includes('/wiki/')) return 'confluence';
  if (u.includes('/browse/') || u.includes('/jira/')) return 'jira';
  return 'other';
}

function isDate(s) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(s || ''));
}

/** Read every value whose key starts with prefix (follows the cursor). */
async function listByPrefix(prefix) {
  const out = [];
  let cursor;
  do {
    let q = kvs.query().where('key', WhereConditions.beginsWith(prefix)).limit(PAGE_SIZE);
    if (cursor) q = q.cursor(cursor);
    const page = await q.getMany();
    for (const r of page.results || []) out.push(r.value);
    cursor = page.nextCursor;
  } while (cursor);
  return out;
}

/**
 * Check one raw decision from the agent and turn it into a clean record.
 * Returns null if the item is not usable.
 */
export function cleanDecision(raw, sourceUrl) {
  if (!raw || typeof raw !== 'object') return null;
  const title = String(raw.title || '').trim().slice(0, 120);
  const decision = String(raw.decision || '').trim().slice(0, 1000);
  if (!title || !decision) return null;
  const tags = Array.isArray(raw.tags)
    ? raw.tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean).slice(0, 6)
    : [];
  const url = String(raw.sourceUrl || sourceUrl || '').trim();
  return {
    id: newId(),
    title,
    decision,
    rationale: String(raw.rationale || '').trim().slice(0, 1000),
    decidedBy: String(raw.decidedBy || 'unknown').trim().slice(0, 100) || 'unknown',
    date: isDate(raw.date) ? raw.date : new Date().toISOString().slice(0, 10),
    sourceUrl: url,
    sourceType: sourceTypeOf(url),
    tags,
    status: 'active',
  };
}

/** @returns {Promise<Decision[]>} all decisions, newest date first */
export async function listDecisions() {
  const all = await listByPrefix(DEC_PREFIX);
  return all.sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

/** @returns {Promise<Decision|undefined>} */
export async function getDecision(id) {
  return kvs.get(DEC_PREFIX + id);
}

/**
 * Save decisions, skipping any whose title + sourceUrl is already stored.
 * @param {Object[]} list raw decision objects
 * @param {string} sourceUrl
 * @returns {Promise<{saved: number, skipped: number, invalid: number, decisions: Decision[]}>}
 */
export async function saveDecisions(list, sourceUrl) {
  const existing = await listDecisions();
  const seen = new Set(existing.map((d) => `${normalize(d.title)}|${normalize(d.sourceUrl)}`));
  const saved = [];
  let skipped = 0;
  let invalid = 0;
  for (const raw of list) {
    const d = cleanDecision(raw, sourceUrl);
    if (!d) {
      invalid += 1;
      continue;
    }
    const key = `${normalize(d.title)}|${normalize(d.sourceUrl)}`;
    if (seen.has(key)) {
      skipped += 1;
      continue;
    }
    seen.add(key);
    await kvs.set(DEC_PREFIX + d.id, d);
    saved.push(d);
  }
  return { saved: saved.length, skipped, invalid, decisions: saved };
}

/**
 * Score one decision against a set of words.
 * Tag hit = 3 points, word in the title = 2, word in the decision text = 1.
 */
export function scoreDecision(d, words) {
  const wordSet = new Set(words);
  const tags = (d.tags || []).map((t) => t.toLowerCase());
  const titleWords = new Set(tokenize(d.title));
  const bodyWords = new Set(tokenize(`${d.decision} ${d.rationale}`));
  let score = 0;
  const matched = new Set();
  for (const t of tags) {
    // A tag can be several words ("feature flags"): count it if every part is present.
    const parts = tokenize(t);
    if (parts.length && parts.every((p) => wordSet.has(p))) {
      score += 3;
      matched.add(t);
    }
  }
  for (const w of wordSet) {
    if (titleWords.has(w)) {
      score += 2;
      matched.add(w);
    } else if (bodyWords.has(w)) {
      score += 1;
      matched.add(w);
    }
  }
  return { score, matched: [...matched] };
}

/** Top matches for a free-text query. */
export async function searchDecisions(query, limit = 5) {
  const words = tokenize(query);
  if (!words.length) return [];
  const all = await listDecisions();
  return all
    .map((d) => ({ ...d, ...scoreDecision(d, words) }))
    .filter((d) => d.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Active decisions that may conflict with a piece of text, best first. */
export async function findConflicts(text, minScore = 3) {
  const words = tokenize(text);
  if (!words.length) return [];
  const all = await listDecisions();
  return all
    .filter((d) => d.status === 'active')
    .map((d) => ({ ...d, ...scoreDecision(d, words) }))
    .filter((d) => d.score >= minScore)
    .sort((a, b) => b.score - a.score);
}

/** @returns {Promise<Decision|null>} the updated decision */
export async function updateStatus(id, status) {
  if (!STATUSES.includes(status)) throw new Error(`Unknown status "${status}"`);
  const d = await getDecision(id);
  if (!d) return null;
  const updated = { ...d, status };
  await kvs.set(DEC_PREFIX + id, updated);
  return updated;
}

/* ---- per-issue memory: comments posted and warnings reviewed ---- */

export async function wasCommented(issueKey, decisionId) {
  return Boolean(await kvs.get(`${COMMENT_PREFIX}${issueKey}:${decisionId}`));
}

export async function markCommented(issueKey, decisionId) {
  await kvs.set(`${COMMENT_PREFIX}${issueKey}:${decisionId}`, { at: new Date().toISOString() });
}

export async function unmarkCommented(issueKey, decisionId) {
  await kvs.delete(`${COMMENT_PREFIX}${issueKey}:${decisionId}`);
}

export async function isReviewed(issueKey, decisionId) {
  return Boolean(await kvs.get(`${REVIEW_PREFIX}${issueKey}:${decisionId}`));
}

export async function markReviewed(issueKey, decisionId) {
  await kvs.set(`${REVIEW_PREFIX}${issueKey}:${decisionId}`, { at: new Date().toISOString() });
}
