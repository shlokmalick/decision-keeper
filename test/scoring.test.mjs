import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tokenize, scoreDecision, cleanDecision } from '../src/store.js';
import { parseDecisionsInput } from '../src/parse.js';

// Decisions as the agent would extract them from docs/sample-page.md
const decisions = [
  { id: 'd1', title: 'Cache sessions in Redis', decision: 'Sessions are cached in Redis, not in-memory.', rationale: 'Multiple app instances', tags: ['caching', 'redis', 'sessions'] },
  { id: 'd2', title: 'No GraphQL this quarter', decision: 'All new endpoints stay REST; no GraphQL this quarter.', rationale: 'No team experience; partner deadline in January', tags: ['api', 'graphql', 'rest'] },
  { id: 'd3', title: 'Use Postgres, not MongoDB, for orders', decision: 'The orders service uses Postgres instead of MongoDB.', rationale: 'Transactions across payments and inventory', tags: ['database', 'postgres', 'mongodb'] },
  { id: 'd4', title: 'Feature flags via LaunchDarkly', decision: 'All new features ship behind LaunchDarkly flags.', rationale: 'Roll back without a deploy', tags: ['feature flags', 'launchdarkly', 'release'] },
  { id: 'd5', title: 'Minimum iOS version is 16', decision: 'The app supports iOS 16 and newer from the December release.', rationale: 'Under 2% on older versions', tags: ['mobile', 'ios'] },
];

const TRIGGER = 4;
const best = (text) => {
  const words = tokenize(text);
  return decisions
    .map((d) => ({ id: d.id, ...scoreDecision(d, words) }))
    .sort((a, b) => b.score - a.score)[0];
};

test('MongoDB issue conflicts with the Postgres decision', () => {
  const r = best('Add MongoDB for orders\nSet up a MongoDB cluster and move the orders collection into it.');
  assert.equal(r.id, 'd3');
  assert.ok(r.score >= TRIGGER, `score ${r.score}`);
});

test('GraphQL issue conflicts with the no-GraphQL decision', () => {
  const r = best('Expose GraphQL endpoint for partner restaurants\nBuild a GraphQL endpoint in front of the menu and order services.');
  assert.equal(r.id, 'd2');
  assert.ok(r.score >= TRIGGER, `score ${r.score}`);
});

test('dark mode issue does not trigger', () => {
  const r = best('Add dark mode to the settings screen\nUsers asked for a dark theme. Add a toggle in Settings and follow the system theme by default.');
  assert.ok(r.score < TRIGGER, `score ${r.score} for ${r.id}`);
});

test('delivery fee bug does not trigger', () => {
  const r = best('Delivery fee shown twice when a coupon is applied\nOn checkout, applying the FREEDEL coupon shows the delivery fee line twice.');
  assert.ok(r.score < TRIGGER, `score ${r.score} for ${r.id}`);
});

test('search for "database" finds the Postgres decision', () => {
  assert.equal(best('database').id, 'd3');
});

test('multi-word tags match', () => {
  assert.ok(scoreDecision(decisions[3], tokenize('remove feature flags')).matched.includes('feature flags'));
});

test('parseDecisionsInput accepts arrays, fenced JSON and wrapped objects', () => {
  assert.equal(parseDecisionsInput('[{"title":"a","decision":"b"}]').length, 1);
  assert.equal(parseDecisionsInput('```json\n[{"title":"a","decision":"b"}]\n```').length, 1);
  assert.equal(parseDecisionsInput('{"decisions":[{"title":"a","decision":"b"},{"title":"c","decision":"d"}]}').length, 2);
  assert.throws(() => parseDecisionsInput('not json'));
});

test('cleanDecision rejects items without a title or decision and fills defaults', () => {
  assert.equal(cleanDecision({ title: 'x' }, 'u'), null);
  const d = cleanDecision({ title: 'T', decision: 'D', date: 'yesterday', tags: ['A'] }, 'https://x.atlassian.net/wiki/spaces/E/pages/1');
  assert.equal(d.decidedBy, 'unknown');
  assert.match(d.date, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(d.tags, ['a']);
  assert.equal(d.sourceType, 'confluence');
  assert.equal(d.status, 'active');
});
