// Stand-in for @forge/bridge with sample data. Used only by "npm run preview", never deployed.
const url = 'https://example.atlassian.net/wiki/spaces/ENG/pages/1';
const make = (id, title, decision, decidedBy, tags) => ({
  id, title, decision, decidedBy, tags, date: '2026-11-12', sourceUrl: url, status: 'active', rationale: '',
});
const all = [
  make('d1', 'Cache sessions in Redis', 'Sessions are cached in Redis, not in-memory.', 'Priya', ['caching', 'redis']),
  make('d2', 'No GraphQL this quarter', 'All new endpoints stay REST.', 'Arjun', ['api', 'graphql']),
  make('d3', 'Use Postgres, not MongoDB', 'The orders service uses Postgres instead of MongoDB.', 'Arjun', ['database', 'postgres', 'mongodb']),
  make('d4', 'Feature flags via LaunchDarkly', 'All new features ship behind LaunchDarkly flags.', 'Leena', ['feature flags', 'launchdarkly']),
  make('d5', 'Minimum iOS version is 16', 'The app supports iOS 16 and newer.', 'Sara', ['mobile', 'ios']),
];
const copy = (v) => JSON.parse(JSON.stringify(v));

export const router = { open: (u) => window.open(u, '_blank', 'noopener') };

export async function invoke(name, payload = {}) {
  const d = all.find((x) => x.id === payload.id);
  if (name === 'listDecisions') return copy(all);
  if (name === 'markReviewed') { d.reviewed = true; return { ok: true }; }
  if (name === 'setStatus') { d.status = payload.status; return { ok: true }; }
  const related = [all[2]];
  return copy({ issueKey: 'ENG-1', related, conflicts: related.filter((x) => x.status === 'active' && !x.reviewed) });
}
