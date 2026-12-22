import Resolver from '@forge/resolver';
import * as store from './store.js';
import { getIssueText, addConflictComment } from './jira.js';
import { parseDecisionsInput } from './parse.js';
import { readSource as loadSource } from './source.js';
import { nameIsInSource } from './text.js';

/** Score needed before the automatic watcher posts a comment. */
const TRIGGER_THRESHOLD = 4;
/** Score needed before a decision is offered as a candidate to the agent or panel. */
const CANDIDATE_THRESHOLD = 3;
/** Score needed before the panel lists a decision as related. */
const RELATED_THRESHOLD = 2;

function short(d) {
  return {
    id: d.id,
    title: d.title,
    decision: d.decision,
    rationale: d.rationale,
    decidedBy: d.decidedBy,
    date: d.date,
    sourceUrl: d.sourceUrl,
    tags: d.tags,
    status: d.status,
    ...(d.score !== undefined ? { score: d.score, matched: d.matched } : {}),
  };
}

/* ------------------------- Rovo actions ------------------------- */

export async function readSource(payload) {
  try {
    return { ok: true, ...(await loadSource(payload?.url, payload?.context)) };
  } catch (e) {
    if (e?.name === 'NeedsAuthenticationError') throw e; // lets Rovo ask the user for access
    console.error('readSource failed', e);
    return { ok: false, error: e.message };
  }
}

export async function saveDecisions(payload) {
  try {
    let list;
    try {
      list = parseDecisionsInput(payload?.decisions);
    } catch (e) {
      return { ok: false, error: `Could not read the decisions JSON: ${e.message}. Send a JSON array of objects.` };
    }
    if (!list.length) return { ok: false, error: 'No decisions were given.' };
    // Check against the real source, so an invented owner or link is never stored.
    const source = await loadSource(payload?.sourceUrl, payload?.context);
    const accepted = list.filter((d) => nameIsInSource(d?.decidedBy, source.text));
    const rejected = list
      .filter((d) => !accepted.includes(d))
      .map((d) => `"${d?.title}": ${d?.decidedBy} is not mentioned in the source`);
    const result = await store.saveDecisions(
      accepted.map((d) => ({ ...d, sourceUrl: source.url })),
      source.url
    );
    return {
      ok: true,
      saved: result.saved,
      skippedAsDuplicates: result.skipped,
      invalid: result.invalid,
      rejected,
      decisions: result.decisions.map(short),
      message: `Saved ${result.saved} decision(s). ${result.skipped} already in the Decision Log. ${result.invalid} could not be used (missing title or decision). ${rejected.length} rejected because the named person is not in the source.`,
    };
  } catch (e) {
    if (e?.name === 'NeedsAuthenticationError') throw e;
    console.error('saveDecisions failed', e);
    return { ok: false, error: `Saving failed: ${e.message}` };
  }
}

export async function searchDecisions(payload) {
  try {
    const query = String(payload?.query || '').trim();
    if (!query) return { ok: false, error: 'Give a topic to search for.' };
    const results = await store.searchDecisions(query, 5);
    return {
      ok: true,
      query,
      count: results.length,
      decisions: results.map(short),
      ...(results.length ? {} : { message: `No stored decisions match "${query}".` }),
    };
  } catch (e) {
    console.error('searchDecisions failed', e);
    return { ok: false, error: `Search failed: ${e.message}` };
  }
}

export async function checkConflict(payload) {
  try {
    const issueKey = String(payload?.issueKey || payload?.context?.jira?.issueKey || '')
      .trim()
      .toUpperCase();
    if (!/^[A-Z][A-Z0-9_]*-\d+$/.test(issueKey)) {
      return { ok: false, error: `"${issueKey}" is not a Jira issue key (example: ENG-42).` };
    }
    const issue = await getIssueText(issueKey);
    const candidates = await store.findConflicts(issue.text, CANDIDATE_THRESHOLD);
    return {
      ok: true,
      issueKey,
      issueSummary: issue.summary,
      count: candidates.length,
      candidates: candidates.slice(0, 5).map(short),
      note: 'Candidates are found by tag and keyword overlap. Judge for each one whether the issue really contradicts it.',
    };
  } catch (e) {
    console.error('checkConflict failed', e);
    return { ok: false, error: e.message };
  }
}

/* ------------------------- Jira trigger ------------------------- */

export async function onIssueChange(event) {
  const issueKey = event?.issue?.key;
  if (!issueKey) return;
  try {
    const issue = await getIssueText(issueKey);
    const conflicts = await store.findConflicts(issue.text, TRIGGER_THRESHOLD);
    for (const d of conflicts) {
      if (await store.wasCommented(issueKey, d.id)) continue;
      // Mark first so a fast second update event cannot post a duplicate.
      await store.markCommented(issueKey, d.id);
      try {
        await addConflictComment(issueKey, d);
      } catch (e) {
        // Not posted, so let the next update try again.
        await store.unmarkCommented(issueKey, d.id);
        throw e;
      }
      console.log(`Decision Keeper: commented on ${issueKey} for ${d.id} (score ${d.score})`);
      break; // one comment per event; a later update can raise the next one
    }
  } catch (e) {
    console.error(`onIssueChange failed for ${issueKey}`, e);
  }
}

/* ------------------------- UI resolvers ------------------------- */

const ui = new Resolver();

ui.define('getIssueDecisions', async ({ context }) => {
  const issueKey = context?.extension?.issue?.key;
  if (!issueKey) return { issueKey: null, conflicts: [], related: [] };
  const issue = await getIssueText(issueKey);
  const words = store.tokenize(issue.text);
  const all = await store.listDecisions();
  const scored = all
    .map((d) => ({ ...d, ...store.scoreDecision(d, words) }))
    .filter((d) => d.score >= RELATED_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
  const withReview = await Promise.all(
    scored.map(async (d) => ({ ...short(d), reviewed: await store.isReviewed(issueKey, d.id) }))
  );
  const conflicts = withReview.filter(
    (d) => d.status === 'active' && d.score >= TRIGGER_THRESHOLD && !d.reviewed
  );
  return { issueKey, conflicts, related: withReview };
});

ui.define('listDecisions', async () => {
  const all = await store.listDecisions();
  return all.map(short);
});

ui.define('markReviewed', async ({ payload, context }) => {
  const issueKey = context?.extension?.issue?.key;
  if (!issueKey || !payload?.id) return { ok: false };
  await store.markReviewed(issueKey, payload.id);
  return { ok: true };
});

ui.define('setStatus', async ({ payload }) => {
  const updated = await store.updateStatus(payload?.id, payload?.status);
  return { ok: Boolean(updated), decision: updated && short(updated) };
});

export const resolver = ui.getDefinitions();
