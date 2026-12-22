import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scoreDecision, tokenize } from '../src/store.js';

const ios = { title: 'Set minimum mobile support to iOS 16', decision: "The mobile app's minimum supported version will be iOS 16 from the December release.", tags: ['mobile', 'ios', 'apple'] };
const db = { title: 'Use Postgres for the new orders service', decision: 'We are going with Postgres, not MongoDB, for orders.', tags: ['database', 'postgres', 'mongodb'] };
const issue = 'Add MongoDB for orders. Set up a MongoDB cluster and move the orders collection into it.';

test('a shared everyday word like "set" does not make a decision related', () => {
  assert.equal(scoreDecision(ios, tokenize(issue)).score, 0);
  assert.ok(scoreDecision(db, tokenize(issue)).score >= 4);
});
