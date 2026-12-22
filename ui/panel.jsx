import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { invoke } from '@forge/bridge';
import { ErrorNotice, SourceLink, Status } from './shared.jsx';
import './theme.css';

const App = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () => invoke('getIssueDecisions').then(setData);

  useEffect(() => {
    load().catch((e) => setError(e.message || String(e)));
  }, []);

  const act = async (name, payload) => {
    setBusy(true);
    setError(null);
    try {
      const res = await invoke(name, payload);
      if (!res?.ok) throw new Error('The change was not saved. Refresh the issue and try again.');
      await load();
    } catch (e) {
      setError(e.message || String(e));
    } finally {
      setBusy(false);
    }
  };

  if (!data) {
    return (
      <main className="panel">
        {error ? <ErrorNotice title="Decision Keeper could not load" message={error} /> : 'Loading decisions…'}
      </main>
    );
  }

  const { conflicts, related } = data;

  return (
    <main className="panel stack">
      {error && <ErrorNotice title="Something went wrong" message={error} />}

      {conflicts.length > 0 ? (
        <section className="notice warn">
          <h2>⚠️ This issue may conflict with a past decision</h2>
          <ul>
            {conflicts.map((d) => (
              <li key={d.id}>
                <SourceLink href={d.sourceUrl}>{d.title}</SourceLink>, decided by {d.decidedBy} on {d.date}
              </li>
            ))}
          </ul>
        </section>
      ) : (
        <section className="notice">
          <h2>No conflicts found</h2>
          <p>Nothing in the Decision Log looks like it clashes with this issue.</p>
        </section>
      )}

      {related.length === 0 ? (
        <p>No related decisions. Ask Decision Keeper in Rovo chat to extract decisions from a Confluence page.</p>
      ) : (
        <section>
          <h2>Related decisions</h2>
          {related.map((d) => (
            <article className="item" key={d.id}>
              <div className="row">
                <h3><SourceLink href={d.sourceUrl}>{d.title}</SourceLink></h3>
                <Status value={d.status} />
                {d.reviewed && <Status value="reviewed" />}
              </div>
              <p>{d.decision}</p>
              <p className="meta">Decided by {d.decidedBy} on {d.date}</p>
              <div className="row">
                <button
                  type="button"
                  className="btn primary"
                  disabled={busy || d.reviewed}
                  onClick={() => act('markReviewed', { id: d.id })}
                >
                  {d.reviewed ? 'Reviewed' : 'Mark as reviewed'}
                </button>
                <button
                  type="button"
                  className="btn"
                  disabled={busy}
                  onClick={() => act('setStatus', { id: d.id, status: d.status === 'active' ? 'reopened' : 'active' })}
                >
                  {d.status === 'active' ? 'Reopen decision' : 'Set back to active'}
                </button>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  );
};

createRoot(document.getElementById('root')).render(<App />);
