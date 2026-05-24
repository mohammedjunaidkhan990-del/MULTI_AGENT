import { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, Plus } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import ReactMarkdown from 'react-markdown';
import api from '../api/axios';

const AGENTS = [
  { value: 'MASTER',    label: 'Master Agent',    color: 'badge-gray' },
  { value: 'RESUME',    label: 'Resume Agent',    color: 'badge-blue' },
  { value: 'SKILL_GAP', label: 'Skill Gap Agent', color: 'badge-green' },
  { value: 'SALARY',    label: 'Salary Agent',    color: 'badge-orange' },
];

export default function Chat() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [agentType, setAgentType] = useState('MASTER');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const bottomRef = useRef();

  useEffect(() => { loadHistory(); }, []);
  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);

  const loadHistory = async () => {
    try {
      const { data } = await api.get('/agent/history');
      setHistory(data || []);
      if (data?.length) {
        const mapped = data.slice(-20).flatMap(h => [
          { role: 'user', text: h.userMessage, time: h.timestamp },
          { role: 'ai', text: h.agentResponse, agentType: h.agentType, time: h.timestamp },
        ]);
        setMessages(mapped);
      }
    } catch {}
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim()) return;
    const text = input;
    setMessages(prev => [...prev, { role: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const { data } = await api.post('/agent/chat', { message: text, agentType });
      setMessages(prev => [...prev, { role: 'ai', text: data.response, agentType: data.agentType }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'ai', text: 'Error: ' + (err.response?.data?.message || err.message), agentType }]);
    } finally { setLoading(false); }
  };

  const agentInfo = AGENTS.find(a => a.value === agentType);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area" style={{ height: '100vh', overflow: 'hidden' }}>
        <Topbar title="AI Chat" subtitle="Chat with your career AI agents" />
        <div className="chat-outer">

          <div className="chat-history-sidebar">
            <div style={{ padding: '16px 12px 8px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Conversations</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setMessages([])}><Plus size={13} /></button>
            </div>
            <div style={{ padding: '0 8px', display: 'flex', flexDirection: 'column', gap: 4 }}>
              {history.slice(0, 15).map((h, i) => (
                <button key={i} className="chat-history-item" onClick={() => {
                  setMessages([
                    { role: 'user', text: h.userMessage, time: h.timestamp },
                    { role: 'ai', text: h.agentResponse, agentType: h.agentType, time: h.timestamp },
                  ]);
                }}>
                  <span className={`badge ${agentBadge(h.agentType)}`} style={{ fontSize: 11 }}>{h.agentType}</span>
                  <p className="chat-history-preview">{h.userMessage?.slice(0, 35)}...</p>
                </button>
              ))}
            </div>
          </div>

          <div className="chat-main-area">
            <div className="agent-selector-bar">
              {AGENTS.map(a => (
                <button key={a.value} className={`agent-selector-btn ${agentType === a.value ? 'active' : ''}`}
                  onClick={() => setAgentType(a.value)}>
                  <span className={`badge ${a.color}`}>{a.label}</span>
                </button>
              ))}
            </div>

            <div className="chat-messages-area">
              {messages.length === 0 && (
                <div className="chat-welcome-state">
                  <div className="stat-icon-wrap stat-icon-blue" style={{ width: 56, height: 56, margin: '0 auto 16px' }}>
                    <MessageSquare size={24} />
                  </div>
                  <h3>Start a conversation</h3>
                  <p>Select an agent type and ask anything about your career</p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 16 }}>
                    {['Analyze my resume', 'What skills am I missing?', 'What salary should I expect?', 'Prepare me for an interview'].map(s => (
                      <button key={s} className="btn btn-ghost btn-sm" onClick={() => setInput(s)}>{s}</button>
                    ))}
                  </div>
                </div>
              )}
              {messages.map((m, i) => (
                <div key={i} className={`chat-msg-row ${m.role}`}>
                  {m.role === 'ai' && (
                    <div className="chat-ai-avatar"><MessageSquare size={14} /></div>
                  )}
                  <div className={`chat-bubble ${m.role}`}>
                    {m.role === 'ai' ? <ReactMarkdown>{m.text}</ReactMarkdown> : m.text}
                    {m.agentType && (
                      <div style={{ marginTop: 6 }}>
                        <span className={`badge ${agentBadge(m.agentType)}`} style={{ fontSize: 11 }}>{m.agentType}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {loading && (
                <div className="chat-msg-row ai">
                  <div className="chat-ai-avatar"><MessageSquare size={14} /></div>
                  <div className="chat-bubble ai">
                    <div className="typing-dots"><span className="dot" /><span className="dot" /><span className="dot" /></div>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            <form className="chat-input-area" onSubmit={sendMessage}>
              <div className="chat-input-wrap">
                <input className="form-control chat-input" placeholder={`Message ${agentInfo?.label}...`}
                  value={input} onChange={e => setInput(e.target.value)} disabled={loading} />
                <button type="submit" className="btn btn-primary chat-send-btn" disabled={loading || !input.trim()}>
                  <Send size={16} />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

function agentBadge(type) {
  const map = { RESUME: 'badge-blue', SKILL_GAP: 'badge-green', INTERVIEW: 'badge-orange', SALARY: 'badge-orange', MASTER: 'badge-gray' };
  return map[type] || 'badge-gray';
}
