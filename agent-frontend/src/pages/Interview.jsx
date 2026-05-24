import { useState, useEffect, useRef } from 'react';
import { Mic, Send, RotateCcw, Trophy } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import CircleProgress from '../components/CircleProgress';
import ReactMarkdown from 'react-markdown';
import api from '../api/axios';

const TOTAL_Q = 5;

export default function Interview() {
  const [sessions, setSessions] = useState([]);
  const [jobRole, setJobRole] = useState('');
  const [phase, setPhase] = useState('setup');
  const [messages, setMessages] = useState([]);
  const [answer, setAnswer] = useState('');
  const [session, setSession] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [loading, setLoading] = useState(false);
  const [scores, setScores] = useState([]);
  const bottomRef = useRef();

  useEffect(() => {
    api.get('/agent/interview/sessions').then(r => setSessions(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const startInterview = async (e) => {
    e.preventDefault();
    if (!jobRole.trim()) return;
    setLoading(true);
    try {
      const { data } = await api.post('/agent/interview/start', { jobRole });
      // data.sessionId is now a proper field on ChatResponse
      const sessionId = data.sessionId;
      if (!sessionId) { alert('Failed to get session ID'); return; }
      setSession({ jobRole, sessionId, allQuestions: data.response });
      // parse first question from the numbered list
      const firstQuestion = parseQuestion(data.response, 0);
      setMessages([{ role: 'ai', text: firstQuestion || data.response }]);
      setQIndex(0); setScores([]); setPhase('interview');
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to start');
    } finally { setLoading(false); }
  };

  // extract question at index from numbered list
  const parseQuestion = (text, index) => {
    const lines = text.split('\n').filter(l => l.trim());
    const questionLines = lines.filter(l => /^\d+\./.test(l.trim()));
    return questionLines[index] || lines[0] || text;
  };

  const submitAnswer = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    const userMsg = answer;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setAnswer('');
    setLoading(true);
    try {
      const { data } = await api.post('/agent/interview/answer', {
        jobRole: session.jobRole,
        answer: userMsg,
        sessionId: session.sessionId,
        questionIndex: qIndex,
      });
      const newQ = qIndex + 1;
      setQIndex(newQ);
      // show feedback
      setMessages(prev => [...prev, { role: 'ai', text: data.response }]);
      const scoreMatch = data.response.match(/(\d{1,2})\/10|score[:\s]+(\d{1,2})/i);
      if (scoreMatch) setScores(prev => [...prev, parseInt(scoreMatch[1] || scoreMatch[2])]);
      if (newQ >= TOTAL_Q || data.response.toLowerCase().includes('interview completed')) {
        setPhase('done');
        api.get('/agent/interview/sessions').then(r => setSessions(r.data || [])).catch(() => {});
      } else {
        // show next question
        const nextQuestion = parseQuestion(session.allQuestions || '', newQ);
        if (nextQuestion) {
          setMessages(prev => [...prev, { role: 'ai', text: nextQuestion }]);
        }
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Error: ' + (err.response?.data?.message || err.message) }]);
    } finally { setLoading(false); }
  };

  const avgScore = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length * 10) : 0;

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title="Mock Interview" subtitle="Practice with AI-powered interviews" />
        <div className="page-body">

          {phase === 'setup' && (
            <div className="interview-setup-layout">
              <div className="card interview-start-card">
                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                  <div className="stat-icon-wrap stat-icon-orange" style={{ width: 56, height: 56, margin: '0 auto 12px' }}>
                    <Mic size={24} />
                  </div>
                  <h2 style={{ fontSize: 22, fontWeight: 700 }}>Start Mock Interview</h2>
                  <p style={{ color: 'var(--text-2)', marginTop: 6, fontSize: 15 }}>AI will ask you {TOTAL_Q} questions and provide feedback</p>
                </div>
                <form onSubmit={startInterview}>
                  <div className="form-group">
                    <label className="form-label">Job Role</label>
                    <input className="form-control" placeholder="e.g. Java Developer, Data Scientist, Product Manager"
                      value={jobRole} onChange={e => setJobRole(e.target.value)} required />
                  </div>
                  <button type="submit" className="btn btn-accent btn-full btn-lg" disabled={loading}>
                    {loading ? <span className="spinner" /> : <><Mic size={16} /> Start Interview</>}
                  </button>
                </form>
              </div>

              {sessions.length > 0 && (
                <div className="card" style={{ marginTop: 20 }}>
                  <div className="card-header">
                    <div className="card-title">Past Sessions</div>
                    <span className="badge badge-gray">{sessions.length}</span>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {sessions.slice(0, 5).map((s, i) => (
                      <div key={i} className="session-row">
                        <div className="stat-icon-wrap stat-icon-orange" style={{ width: 32, height: 32 }}>
                          <Mic size={14} />
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontSize: 15, fontWeight: 600 }}>{s.jobRole}</p>
                          <p style={{ fontSize: 13, color: 'var(--text-2)' }}>{s.createdAt ? new Date(s.createdAt).toLocaleDateString() : ''}</p>
                        </div>
                        <span className={`badge ${s.completed ? 'badge-green' : 'badge-orange'}`}>
                          {s.completed ? 'Completed' : 'In Progress'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {phase === 'interview' && (
            <div className="interview-active-layout">
              <div className="card interview-progress-card">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>Question {Math.min(qIndex + 1, TOTAL_Q)} of {TOTAL_Q}</span>
                  <span className="badge badge-orange">{session?.jobRole}</span>
                </div>
                <div className="progress-bar-wrap">
                  <div className="progress-bar-fill" style={{ width: `${(qIndex / TOTAL_Q) * 100}%`, background: '#F59E0B' }} />
                </div>
              </div>

              <div className="card interview-chat-card">
                <div className="interview-messages">
                  {messages.map((m, i) => (
                    <div key={i} className={`interview-msg ${m.role}`}>
                      {m.role === 'ai' && <div className="ai-avatar"><Mic size={14} /></div>}
                      <div className={`interview-bubble ${m.role}`}>
                        {m.role === 'ai' ? <ReactMarkdown>{m.text}</ReactMarkdown> : m.text}
                      </div>
                    </div>
                  ))}
                  {loading && (
                    <div className="interview-msg ai">
                      <div className="ai-avatar"><Mic size={14} /></div>
                      <div className="interview-bubble ai typing-bubble">
                        <span className="dot" /><span className="dot" /><span className="dot" />
                      </div>
                    </div>
                  )}
                  <div ref={bottomRef} />
                </div>

                <form className="interview-input-bar" onSubmit={submitAnswer}>
                  <textarea className="form-control" placeholder="Type your answer..."
                    value={answer} onChange={e => setAnswer(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submitAnswer(e); } }}
                    rows={3} disabled={loading} />
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button type="submit" className="btn btn-primary" disabled={loading || !answer.trim()}>
                      <Send size={14} /> Submit Answer
                    </button>
                    <button type="button" className="btn btn-ghost" onClick={() => setPhase('setup')}>
                      <RotateCcw size={14} /> End
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {phase === 'done' && (
            <div className="interview-done-layout">
              <div className="card interview-score-card">
                <div style={{ textAlign: 'center' }}>
                  <div className="stat-icon-wrap stat-icon-green" style={{ width: 56, height: 56, margin: '0 auto 16px' }}>
                    <Trophy size={24} />
                  </div>
                  <h2 style={{ fontSize: 22, fontWeight: 800, marginBottom: 6 }}>Interview Complete</h2>
                  <p style={{ color: 'var(--text-2)', fontSize: 15 }}>Your performance summary</p>
                  <div style={{ margin: '24px auto', display: 'inline-block' }}>
                    <CircleProgress value={avgScore} size={130} stroke={10} color="#06D6A0" label="Score" />
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--text-2)' }}>Based on {scores.length} evaluated answers</p>
                </div>
              </div>

              <div className="card" style={{ flex: 1 }}>
                <div className="card-title" style={{ marginBottom: 16 }}>Interview Feedback</div>
                <div className="interview-messages" style={{ maxHeight: 400, overflowY: 'auto' }}>
                  {messages.filter(m => m.role === 'ai').slice(-3).map((m, i) => (
                    <div key={i} className="md-body" style={{ marginBottom: 16, paddingBottom: 16, borderBottom: '1px solid var(--border)' }}>
                      <ReactMarkdown>{m.text}</ReactMarkdown>
                    </div>
                  ))}
                </div>
                <button className="btn btn-accent" style={{ marginTop: 16 }} onClick={() => { setPhase('setup'); setJobRole(''); setMessages([]); }}>
                  <RotateCcw size={14} /> Start New Interview
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
