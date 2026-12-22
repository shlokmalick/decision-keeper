import { test } from 'node:test';
import assert from 'node:assert/strict';
import { htmlToText, parseSourceUrl, nameIsInSource } from '../src/text.js';

test('htmlToText keeps words, lines and entities', () => {
  assert.equal(htmlToText('<h2>API &amp; data</h2><p>Use <strong>Redis</strong>.</p><ul><li>One</li><li>Two</li></ul>'), 'API & data\nUse Redis.\n- One\n- Two');
});

test('parseSourceUrl finds page ids and issue keys', () => {
  const site = 'https://x.atlassian.net';
  assert.deepEqual(parseSourceUrl(`${site}/wiki/spaces/ENG/pages/2916353/Sync`), { pageId: '2916353' });
  assert.deepEqual(parseSourceUrl(`${site}/wiki/spaces/ENG/pages/edit-v2/42`), { pageId: '42' });
  assert.deepEqual(parseSourceUrl(`${site}/browse/QB-1`), { issueKey: 'QB-1' });
  assert.deepEqual(parseSourceUrl('Architecture sync'), {});
});

test('nameIsInSource rejects invented people', () => {
  const text = 'Priya Nair (Tech Lead), Arjun Mehta. Decided by Arjun.';
  assert.equal(nameIsInSource('Arjun Mehta', text), true);
  assert.equal(nameIsInSource('unknown', text), true);
  assert.equal(nameIsInSource('Sarah Chen', text), false);
});
