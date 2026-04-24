import { useState } from 'react';
import './index.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function App() {
  const [input, setInput] = useState('A->B\nA->C\nB->D\nC->E');
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    setError(null);
    setResponse(null);
    setLoading(true);

    const lines = input
      .split('\n')
      .map((l) => l.trim())
      .filter((l) => l.length > 0);

    if (lines.length === 0) {
      setError('Please enter at least one edge.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_URL}/bfhl`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ data: lines }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'API request failed');
      }

      setResponse(data);
    } catch (err) {
      setError(err.message || 'Failed to connect to API');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="header-badge">
          <span className="dot"></span>
          Graph Processor API
        </div>
        <h1>Tree Hierarchy Builder</h1>
        <p>Enter directed edges to build tree hierarchies, detect cycles, and analyze graph structures.</p>
      </header>

      {/* Input Card */}
      <div className="card">
        <div className="card-title">
          <span className="icon">⌨️</span>
          Input Edges
        </div>
        <div className="textarea-wrapper">
          <textarea
            id="edge-input"
            className="textarea"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Enter edges one per line, e.g.&#10;A->B&#10;A->C&#10;B->D"
            spellCheck={false}
          />
        </div>
        <p className="textarea-hint">
          Format: <code>X-&gt;Y</code> — single uppercase letters only. One edge per line.
        </p>
        <button
          id="submit-btn"
          className="btn-primary"
          onClick={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Processing…
            </>
          ) : (
            <>🚀 Process Edges</>
          )}
        </button>
      </div>

      {/* Error */}
      {error && (
        <div className="card response-section">
          <div className="status-bar error">
            ❌ {error}
          </div>
        </div>
      )}

      {/* Response */}
      {response && (
        <div className="response-section">
          {/* Identity */}
          <div className="card">
            <div className="card-title">
              <span className="icon">👤</span>
              Identity
            </div>
            <div className="identity-bar">
              <div className="identity-item">
                <span className="key">User ID</span>
                <span className="val">{response.user_id}</span>
              </div>
              <div className="identity-item">
                <span className="key">Email</span>
                <span className="val">{response.email_id}</span>
              </div>
              <div className="identity-item">
                <span className="key">Roll Number</span>
                <span className="val">{response.college_roll_number}</span>
              </div>
            </div>
          </div>

          {/* Summary */}
          <div className="card">
            <div className="card-title">
              <span className="icon">📊</span>
              Summary
            </div>
            <div className="summary-grid">
              <div className="summary-item">
                <div className="value">{response.summary.total_trees}</div>
                <div className="label">Trees</div>
              </div>
              <div className="summary-item">
                <div className="value">{response.summary.total_cycles}</div>
                <div className="label">Cycles</div>
              </div>
              <div className="summary-item">
                <div className="value">{response.summary.largest_tree_root || '—'}</div>
                <div className="label">Largest Root</div>
              </div>
            </div>
          </div>

          {/* Hierarchies */}
          {response.hierarchies && response.hierarchies.length > 0 && (
            <div className="card">
              <div className="card-title">
                <span className="icon">🌲</span>
                Hierarchies
              </div>
              <div className="hierarchy-list">
                {response.hierarchies.map((h, idx) => (
                  <div className="hierarchy-card" key={idx}>
                    <div className="hierarchy-header">
                      <div className="hierarchy-root">{h.root}</div>
                      <div className="hierarchy-meta">
                        <span className="title">Root: {h.root}</span>
                        <span className="subtitle">
                          {h.has_cycle === true ? 'Cycle detected' : `Depth: ${h.depth}`}
                        </span>
                      </div>
                      <span
                        className={`badge ${h.has_cycle === true ? 'cycle' : 'tree'}`}
                        style={{ marginLeft: 'auto' }}
                      >
                        {h.has_cycle === true ? 'Cycle' : 'Tree'}
                      </span>
                    </div>
                    <div className="json-block">
                      <pre>{JSON.stringify(h.tree, null, 2)}</pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Invalid & Duplicate */}
          <div className="card">
            <div className="card-title">
              <span className="icon">⚠️</span>
              Edge Details
            </div>

            <div className="tag-section">
              <div className="tag-section-title">Invalid Entries</div>
              {response.invalid_entries && response.invalid_entries.length > 0 ? (
                <div className="tags">
                  {response.invalid_entries.map((e, i) => (
                    <span className="tag invalid" key={i}>{e}</span>
                  ))}
                </div>
              ) : (
                <span className="empty-message">None</span>
              )}
            </div>

            <div className="tag-section">
              <div className="tag-section-title">Duplicate Edges</div>
              {response.duplicate_edges && response.duplicate_edges.length > 0 ? (
                <div className="tags">
                  {response.duplicate_edges.map((e, i) => (
                    <span className="tag duplicate" key={i}>{e}</span>
                  ))}
                </div>
              ) : (
                <span className="empty-message">None</span>
              )}
            </div>
          </div>

          {/* Raw JSON */}
          <div className="card">
            <div className="card-title">
              <span className="icon">📋</span>
              Raw JSON Response
            </div>
            <div className="json-block">
              <pre>{JSON.stringify(response, null, 2)}</pre>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
