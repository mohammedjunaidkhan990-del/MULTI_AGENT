import { useState, useEffect } from 'react';
import { Clock, Filter } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import api from '../api/axios';

const FILTERS = ['ALL', 'MASTER', 'RESUME', 'SKILL_GAP', 'INTERVIEW', 'SALARY'];

const badgeColor = { RESUME: 'badge-blue', SKILL_GAP: 'badge-green', INTERVIEW: 'badge-orange', SALARY: 'badge-orange', MASTER: 'badge-gray' };

export default function History() {
  const [history, setHistory] = useState([]);
  const [filter, setFilter] = useState('ALL');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/agent/history')
      .then(r => setHistory(r.data || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'ALL' ? history : history.filter(h => h.agentType === filter);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title="History" subtitle="All your AI interactions in one place" />
        <div className="page-body">

          {/* Filter */}
          <div className="filter-chips" style={{ marginBottom: 24 }}>
            <Filter size={14} style={{ color: 'var(--text-2)' }} />
            {FILTERS.map(f => (
              <button key={f} className={`filter-chip ${filter === f ? 'active' : ''}`} onClick={() => setFilter(f)}>
                {f}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 48 }}><span className="spinner" style={{ width: 32, height: 32 }} /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state"><Clock size={36} style={{ color: 'var(--text-3)', marginBottom: 12 }} /><h3>No history found</h3><p>Start chatting with AI to see your history here</p></div>
          ) : (
            <div className="timeline">
              {filtered.map((h, i) => (
                <div key={i} className="timeline-item">
                  <div className="timeline-dot" />
                  <div className="card timeline-card">
                    <div className="timeline-card-header">
                      <span className={`badge ${badgeColor[h.agentType] || 'badge-gray'}`}>{h.agentType}</span>
                      <span className="timeline-time"><Clock size={11} /> {formatTime(h.timestamp)}</span>
                    </div>
                    <div className="timeline-user-msg">
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>You</span>
                      <p style={{ fontSize: 15, marginTop: 4, color: 'var(--text)' }}>{h.userMessage}</p>
                    </div>
                    <div className="timeline-ai-msg">
                      <span style={{ fontSize: 12, fontWeight: 600, color: 'var(--secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>AI Response</span>
                      <p style={{ fontSize: 14, marginTop: 4, color: 'var(--text-2)', lineHeight: 1.6 }}>
                        {h.agentResponse?.slice(0, 200)}{h.agentResponse?.length > 200 ? '...' : ''}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function formatTime(ts) {
  if (!ts) return '';
  try { return new Date(ts).toLocaleString(); } catch { return ts; }
}
