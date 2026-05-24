import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, TrendingUp, Mic, MessageSquare, ArrowRight, Clock } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import CircleProgress from '../components/CircleProgress';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [sessions, setSessions] = useState([]);

  useEffect(() => {
    api.get('/resume/analysis').then(r => {
      if (r.data && r.data.atsScore != null) setAnalysis(r.data);
    }).catch(() => {});
    api.get('/agent/history').then(r => setHistory(r.data?.slice(0, 4) || [])).catch(() => {});
    api.get('/agent/interview/sessions').then(r => setSessions(r.data || [])).catch(() => {});
  }, []);

  const atsScore  = analysis?.atsScore  || 0;
  const skillMatch = analysis?.skillMatch || 0;

  const quickActions = [
    { icon: FileText,    label: 'Analyze Resume',   path: '/resume',    color: 'stat-icon-blue' },
    { icon: TrendingUp,  label: 'Check Skill Gap',  path: '/skill-gap', color: 'stat-icon-green' },
    { icon: Mic,         label: 'Mock Interview',   path: '/interview', color: 'stat-icon-orange' },
    { icon: MessageSquare, label: 'AI Chat',        path: '/chat',      color: 'stat-icon-purple' },
  ];

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title={`Welcome back, ${user?.username}`} subtitle="Your career progress overview" />
        <div className="page-body">

          {/* Stats Row */}
          <div className="dashboard-stats">
            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-blue">
                <FileText size={20} />
              </div>
              <div className="stat-info">
                <div className="stat-value">{atsScore || '—'}</div>
                <div className="stat-label">Resume ATS Score</div>
                <div className="stat-change up">{atsScore ? '↑ AI Analyzed' : 'Upload resume'}</div>
              </div>
              <CircleProgress value={atsScore} size={64} stroke={6} color="#2D7DD2" label="%" />
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-green">
                <TrendingUp size={20} />
              </div>
              <div className="stat-info">
                <div className="stat-value">{skillMatch || '—'}</div>
                <div className="stat-label">Skill Match %</div>
                <div style={{ marginTop: 8 }}>
                  <div className="progress-bar-wrap">
                    <div className="progress-bar-fill" style={{ width: `${skillMatch}%` }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-orange">
                <Mic size={20} />
              </div>
              <div className="stat-info">
                <div className="stat-value">{sessions.length}</div>
                <div className="stat-label">Interview Sessions</div>
                <div className="stat-change up">{sessions.filter(s => s.completed).length} completed</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-purple">
                <Clock size={20} />
              </div>
              <div className="stat-info">
                <div className="stat-value">{history.length}</div>
                <div className="stat-label">AI Interactions</div>
                <div className="stat-change up">Total chats</div>
              </div>
            </div>
          </div>

          <div className="dashboard-grid">
            {/* Quick Actions */}
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Quick Actions</div>
                  <div className="card-subtitle">Jump into your career tools</div>
                </div>
              </div>
              <div className="quick-actions-grid">
                {quickActions.map(({ icon: Icon, label, path, color }) => (
                  <button key={path} className="quick-action-btn" onClick={() => navigate(path)}>
                    <div className={`stat-icon-wrap ${color}`} style={{ width: 40, height: 40 }}>
                      <Icon size={18} />
                    </div>
                    <span>{label}</span>
                    <ArrowRight size={14} className="qa-arrow" />
                  </button>
                ))}
              </div>
            </div>

            {/* Recent Chat History */}
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Recent AI Interactions</div>
                  <div className="card-subtitle">Your latest conversations</div>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => navigate('/history')}>View All</button>
              </div>
              {history.length === 0 ? (
                <div className="empty-state" style={{ padding: '24px' }}>
                  <MessageSquare size={32} style={{ color: 'var(--text-3)', marginBottom: 8 }} />
                  <p>No interactions yet. Start chatting with AI!</p>
                </div>
              ) : (
                <div className="history-list">
                  {history.map((h, i) => (
                    <div key={i} className="history-item-row">
                      <span className={`badge badge-${agentColor(h.agentType)}`}>{h.agentType}</span>
                      <div className="history-item-text">
                        <p className="history-user-msg">{h.userMessage?.slice(0, 60)}...</p>
                        <p className="history-time"><Clock size={11} /> {formatTime(h.timestamp)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function agentColor(type) {
  const map = { RESUME: 'blue', SKILL_GAP: 'green', INTERVIEW: 'orange', SALARY: 'purple', MASTER: 'gray' };
  return map[type] || 'gray';
}
function formatTime(ts) {
  if (!ts) return '';
  try { return new Date(ts).toLocaleString(); } catch { return ts; }
}
