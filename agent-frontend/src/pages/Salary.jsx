import { useState } from 'react';
import { DollarSign, TrendingUp, Lightbulb, Plus, X } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import ReactMarkdown from 'react-markdown';
import api from '../api/axios';

export default function Salary() {
  const [form, setForm] = useState({ jobRole: '', location: '', experienceLevel: '' });
  const [skills, setSkills] = useState([]);
  const [skillInput, setSkillInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const addSkill = () => {
    const v = skillInput.trim();
    if (v && !skills.includes(v)) setSkills([...skills, v]);
    setSkillInput('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/agent/salary', { ...form, skills });
      setResult(data.response);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed');
    } finally { setLoading(false); }
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title="Salary Advisor" subtitle="Get AI-powered salary insights for your role" />
        <div className="page-body">
          <div className="salary-layout">
            <div className="card salary-form-card">
              <div className="card-header">
                <div>
                  <div className="card-title">Get Salary Estimate</div>
                  <div className="card-subtitle">Fill in your details for accurate insights</div>
                </div>
                <div className="stat-icon-wrap stat-icon-green" style={{ width: 40, height: 40 }}>
                  <DollarSign size={18} />
                </div>
              </div>
              <form onSubmit={handleSubmit}>
                <div className="form-group">
                  <label className="form-label">Job Role</label>
                  <input className="form-control" placeholder="e.g. Software Engineer, Data Scientist"
                    value={form.jobRole} onChange={e => setForm({ ...form, jobRole: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input className="form-control" placeholder="e.g. New York, Remote, Bangalore"
                    value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Experience Level</label>
                  <select className="form-control" value={form.experienceLevel} onChange={e => setForm({ ...form, experienceLevel: e.target.value })}>
                    <option value="">Select level</option>
                    <option value="Fresher">Fresher (0-1 yr)</option>
                    <option value="Junior">Junior (1-3 yrs)</option>
                    <option value="Mid">Mid Level (3-6 yrs)</option>
                    <option value="Senior">Senior (6-10 yrs)</option>
                    <option value="Lead">Lead / Principal (10+ yrs)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Skills</label>
                  <div className="tag-input-row">
                    <input className="form-control" placeholder="Add a skill..."
                      value={skillInput} onChange={e => setSkillInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addSkill())} />
                    <button type="button" className="btn btn-primary btn-sm" onClick={addSkill}><Plus size={14} /></button>
                  </div>
                  <div className="tags-wrap" style={{ marginTop: 10 }}>
                    {skills.map(s => (
                      <span key={s} className="tag tag-blue editable-tag">
                        {s} <button type="button" onClick={() => setSkills(skills.filter(x => x !== s))}><X size={11} /></button>
                      </span>
                    ))}
                  </div>
                </div>
                <button type="submit" className="btn btn-accent btn-full btn-lg" disabled={loading}>
                  {loading ? <span className="spinner" /> : <><TrendingUp size={16} /> Get Salary Insights</>}
                </button>
              </form>
            </div>

            {result ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="card salary-result-hero">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                    <div className="stat-icon-wrap stat-icon-green" style={{ width: 44, height: 44 }}>
                      <DollarSign size={20} />
                    </div>
                    <div>
                      <div className="card-title">Salary Analysis</div>
                      <div className="card-subtitle">{form.jobRole} • {form.location} • {form.experienceLevel}</div>
                    </div>
                  </div>
                  <div className="md-body"><ReactMarkdown>{result}</ReactMarkdown></div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    <Lightbulb size={16} color="var(--warning)" />
                    <div className="card-title">Negotiation Tips</div>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {['Research market rates before negotiating', 'Highlight unique skills and achievements', 'Consider total compensation, not just base salary', 'Be confident and know your worth'].map((tip, i) => (
                      <div key={i} className="tip-item">
                        <span className="tip-num">{i + 1}</span>
                        <span style={{ fontSize: 15 }}>{tip}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="card salary-empty">
                <div className="empty-state">
                  <DollarSign size={40} style={{ color: 'var(--text-3)', marginBottom: 12 }} />
                  <h3>Fill in the form</h3>
                  <p>Get AI-powered salary insights, market comparisons, and negotiation tips</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
