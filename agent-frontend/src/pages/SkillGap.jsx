import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Plus, X, Zap, BookOpen, CheckCircle, XCircle } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import CircleProgress from '../components/CircleProgress';
import api from '../api/axios';

export default function SkillGap() {
  const location = useLocation();
  const preJob = location.state?.job;

  const [userSkills, setUserSkills] = useState([]);
  const [requiredSkills, setRequiredSkills] = useState(preJob?.requiredSkills || []);
  const [jobTitle, setJobTitle] = useState(preJob?.title || '');
  const [userInput, setUserInput] = useState('');
  const [reqInput, setReqInput] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const addTag = (list, setList, input, setInput) => {
    const val = input.trim();
    if (val && !list.includes(val)) setList([...list, val]);
    setInput('');
  };

  const removeTag = (list, setList, tag) => setList(list.filter(t => t !== tag));

  const handleAnalyze = async () => {
    if (!userSkills.length || !requiredSkills.length) return;
    setLoading(true);
    try {
      const { data } = await api.post('/agent/skill-gap', { userSkills, requiredSkills, jobTitle });
      setResult(parseResult(data.response, userSkills, requiredSkills));
    } catch (err) {
      alert(err.response?.data?.message || 'Analysis failed');
    } finally { setLoading(false); }
  };

  const parseResult = (text, user, required) => {
    const matched = required.filter(s => user.some(u => u.toLowerCase().includes(s.toLowerCase()) || s.toLowerCase().includes(u.toLowerCase())));
    const missing = required.filter(s => !matched.includes(s));
    const pct = Math.round((matched.length / required.length) * 100);
    return { text, matched, missing, pct };
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title="Skill Gap Analysis" subtitle="Identify missing skills for your target role" />
        <div className="page-body">

          <div className="form-group" style={{ maxWidth: 400 }}>
            <label className="form-label">Target Job Title</label>
            <input className="form-control" placeholder="e.g. Java Developer" value={jobTitle} onChange={e => setJobTitle(e.target.value)} />
          </div>

          <div className="skill-gap-columns">
            <div className="card">
              <div className="card-header">
                <div className="card-title">Your Skills</div>
                <span className="badge badge-blue">{userSkills.length}</span>
              </div>
              <div className="tag-input-row">
                <input className="form-control" placeholder="Add a skill..." value={userInput}
                  onChange={e => setUserInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addTag(userSkills, setUserSkills, userInput, setUserInput)} />
                <button className="btn btn-primary btn-sm" onClick={() => addTag(userSkills, setUserSkills, userInput, setUserInput)}>
                  <Plus size={14} />
                </button>
              </div>
              <div className="tags-wrap" style={{ marginTop: 12 }}>
                {userSkills.length === 0 && <p style={{ color: 'var(--text-3)', fontSize: 14 }}>Add your skills above</p>}
                {userSkills.map(s => (
                  <span key={s} className="tag tag-blue editable-tag">
                    {s}
                    <button onClick={() => removeTag(userSkills, setUserSkills, s)}><X size={11} /></button>
                  </span>
                ))}
              </div>
            </div>

            <div className="skill-gap-center">
              <button className="btn btn-accent btn-lg" onClick={handleAnalyze} disabled={loading || !userSkills.length || !requiredSkills.length}>
                {loading ? <span className="spinner" /> : <><Zap size={16} /> Analyze Gap</>}
              </button>
            </div>

            <div className="card">
              <div className="card-header">
                <div className="card-title">Job Required Skills</div>
                <span className="badge badge-orange">{requiredSkills.length}</span>
              </div>
              <div className="tag-input-row">
                <input className="form-control" placeholder="Add required skill..." value={reqInput}
                  onChange={e => setReqInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && addTag(requiredSkills, setRequiredSkills, reqInput, setReqInput)} />
                <button className="btn btn-primary btn-sm" onClick={() => addTag(requiredSkills, setRequiredSkills, reqInput, setReqInput)}>
                  <Plus size={14} />
                </button>
              </div>
              <div className="tags-wrap" style={{ marginTop: 12 }}>
                {requiredSkills.length === 0 && <p style={{ color: 'var(--text-3)', fontSize: 14 }}>Add required skills or select a job</p>}
                {requiredSkills.map(s => (
                  <span key={s} className="tag tag-orange editable-tag">
                    {s}
                    <button onClick={() => removeTag(requiredSkills, setRequiredSkills, s)}><X size={11} /></button>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {result && (
            <div className="skill-gap-result">
              <div className="card skill-gap-score-card">
                <div style={{ textAlign: 'center' }}>
                  <CircleProgress value={result.pct} size={120} stroke={10}
                    color={result.pct >= 70 ? '#06D6A0' : result.pct >= 40 ? '#F59E0B' : '#EF4444'} label="Match" />
                  <p style={{ marginTop: 12, fontWeight: 700, fontSize: 17 }}>Skill Match</p>
                  <p style={{ color: 'var(--text-2)', fontSize: 14 }}>{result.matched.length} of {result.matched.length + result.missing.length} skills matched</p>
                </div>
              </div>

              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <CheckCircle size={16} color="#059669" />
                    <div className="card-title">Matched Skills</div>
                  </div>
                  <div className="tags-wrap">
                    {result.matched.length === 0
                      ? <p style={{ color: 'var(--text-3)', fontSize: 14 }}>No matches found</p>
                      : result.matched.map(s => <span key={s} className="tag tag-green">{s}</span>)}
                  </div>
                </div>

                <div className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                    <XCircle size={16} color="var(--danger)" />
                    <div className="card-title">Missing Skills</div>
                  </div>
                  <div className="tags-wrap">
                    {result.missing.length === 0
                      ? <p style={{ color: 'var(--text-3)', fontSize: 14 }}>No missing skills</p>
                      : result.missing.map(s => <span key={s} className="tag tag-red">{s}</span>)}
                  </div>
                </div>

                {result.missing.length > 0 && (
                  <div className="card">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                      <BookOpen size={16} color="var(--secondary)" />
                      <div className="card-title">Recommended Courses</div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {result.missing.slice(0, 4).map(skill => (
                        <div key={skill} className="course-card">
                          <div className="stat-icon-wrap stat-icon-blue" style={{ width: 32, height: 32 }}>
                            <BookOpen size={14} />
                          </div>
                          <div>
                            <p style={{ fontSize: 15, fontWeight: 600 }}>Learn {skill}</p>
                            <p style={{ fontSize: 13, color: 'var(--text-2)' }}>Udemy • Coursera • YouTube</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
