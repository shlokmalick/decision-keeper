import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { invoke } from '@forge/bridge';
import { ErrorNotice, SourceLink, Status } from './shared.jsx';
import './theme.css';

const COLUMNS = [
  ['title', 'Title', true],
  ['decision', 'Decision', false],
  ['decidedBy', 'Decided by', true],
  ['date', 'Date', true],
  ['tags', 'Tags', false],
  ['status', 'Status', true],
  ['source', 'Source', false],
];

const App = () => {
  const [decisions, setDecisions] = useState(null);
  const [error, setError] = useState(null);
  const [text, setText] = useState('');
  const [status, setStatus] = useState('all');
  const [sort, setSort] = useState({ key: 'date', dir: -1 });

  useEffect(() => {
    invoke('listDecisions')
      .then(setDecisions)
      .catch((e) => setError(e.message || String(e)));
  }, []);

  const rows = useMemo(() => {
    const q = text.trim().toLowerCase();
    return (decisions || [])
      .filter((d) => status === 'all' || d.status === status)
      .filter((d) =>
        [d.title, d.decision, d.rationale, d.decidedBy, (d.tags || []).join(' ')].join(' ').toLowerCase().includes(q)
      )
      .sort((a, b) => sort.dir * String(a[sort.key]).localeCompare(String(b[sort.key])));
  }, [decisions, text, status, sort]);

  if (error) {
    return (
      <main className="page">
        <ErrorNotice title="Could not load the Decision Log" message={error} />
      </main>
    );
  }
  if (!decisions) return <main className="page" aria-busy="true">Loading the Decision Log…</main>;

  return (
    <main className="page">
      <h1>Decision Log</h1>
      <p className="lead">
        {decisions.length} {decisions.length === 1 ? 'decision' : 'decisions'} your team has saved
      </p>

      <div className="filters">
        <label className="grow">
          Filter by word
          <input value={text} placeholder="e.g. database" onChange={(e) => setText(e.target.value)} />
        </label>
        <label>
          Status
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="active">Active</option>
            <option value="reopened">Reopened</option>
            <option value="superseded">Superseded</option>
          </select>
        </label>
      </div>

      {rows.length === 0 ? (
        <p className="notice empty">
          {decisions.length === 0
            ? 'No decisions yet. Open a Confluence page, choose Decision Keeper in Rovo chat and ask "Extract decisions from this page".'
            : 'No decisions match this filter.'}
        </p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                {COLUMNS.map(([key, label, sortable]) => (
                  <th
                    key={key}
                    scope="col"
                    aria-sort={sort.key === key ? (sort.dir === 1 ? 'ascending' : 'descending') : undefined}
                  >
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() => setSort({ key, dir: sort.key === key ? -sort.dir : 1 })}
                      >
                        {label}
                        {sort.key === key ? (sort.dir === 1 ? ' ↑' : ' ↓') : ''}
                      </button>
                    ) : (
                      label
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id}>
                  <td className="title">{d.title}</td>
                  <td>{d.decision}</td>
                  <td>{d.decidedBy}</td>
                  <td className="nowrap">{d.date}</td>
                  <td>
                    <div className="tags">
                      {(d.tags || []).map((t) => (
                        <span className="tag" key={t}>{t}</span>
                      ))}
                    </div>
                  </td>
                  <td><Status value={d.status} /></td>
                  <td>{d.sourceUrl ? <SourceLink href={d.sourceUrl}>Open</SourceLink> : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

createRoot(document.getElementById('root')).render(<App />);
