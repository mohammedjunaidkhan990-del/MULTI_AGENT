import { useState, useEffect, useRef } from 'react';
import { Upload, FileText, Trash2, RefreshCw, CheckCircle, XCircle, Lightbulb } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import CircleProgress from '../components/CircleProgress';
import api from '../api/axios';

export default function Resume() {
  const [resume, setResume] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [history, setHistory] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [drag, setDrag] = useState(false);
  const [alert, setAlert] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    api.get('/resume/latest').then(r => setResume(r.data)).catch(() => {});
    api.get('/resume/analysis').then(r => {
      // backend returns empty object {} when no analysis exists yet
      if (r.data && r.data.atsScore != null) setAnalysis(normalizeAnalysis(r.data));
    }).catch(() => {});
    api.get('/resume/history').then(r => setHistory(r.data || [])).catch(() => {});
  }, []);

  const uploadFile = async (file) => {
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    setUploading(true);
    try {
      const { data } = await api.post('/resume/upload', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setResume(data);
      setAnalysis(null); // new resume — clear old analysis until user clicks Analyze
      setAlert({ type: 'success', msg: 'Resume uploaded! Click "Analyze with AI" to analyze it.' });
      api.get('/resume/history').then(r => setHistory(r.data || [])).catch(() => {});
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Upload failed' });
    } finally { setUploading(false); }
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDrag(false);
    uploadFile(e.dataTransfer.files[0]);
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    try {
      const { data } = await api.post('/agent/resume/analyze');
      const aiText = data.response || '';

      // parse AI markdown response into structured fields matching AnalysisResponse DTO
      const atsScore   = parseScore(aiText);
      const strengths  = extractSection(aiText, ['strength', 'positive', 'good']).join('; ');
      const weaknesses = extractSection(aiText, ['weakness', 'improve', 'missing', 'lack']).join('; ');
      const suggestions= extractSection(aiText, ['suggest', 'recommend', 'tip', 'action']).join('; ');

      // save to backend with correct field names
      await api.post('/resume/analysis', { atsScore, strengths, weaknesses, suggestions });

      // display locally — normalize into arrays for rendering
      setAnalysis(normalizeAnalysis({ atsScore, strengths, weaknesses, suggestions, summary: aiText }));
      setAlert({ type: 'success', msg: 'Analysis complete!' });
    } catch (err) {
      setAlert({ type: 'error', msg: err.response?.data?.message || 'Analysis failed' });
    } finally { setAnalyzing(false); }
  };

  const parseScore = (text) => {
    const m = text.match(/(\d{1,3})\s*(?:\/\s*100|%|\s*out of)/i);
    return m ? Math.min(parseInt(m[1]), 100) : 0;
  };

  const handleDelete = async (id) => {
    try {
      await api.delete(`/resume/${id}`);
      setHistory(h => h.filter(r => r.id !== id));
      if (resume?.id === id) setResume(null);
    } catch {}
  };

  // ensure strengths/weaknesses/suggestions are always arrays
  const normalizeAnalysis = (data) => {
    if (!data) return null;
    const text = data.summary || '';
    const strengths   = data.strengths   ? toArray(data.strengths)   : extractSection(text, ['strength', 'positive', 'good']);
    const weaknesses  = data.weaknesses  ? toArray(data.weaknesses)  : extractSection(text, ['weakness', 'improve', 'missing', 'lack']);
    const suggestions = data.suggestions ? toArray(data.suggestions) : extractSection(text, ['suggest', 'recommend', 'tip', 'action']);
    return { ...data, atsScore: data.atsScore || parseScore(text), strengths, weaknesses, suggestions };
  };

  const toArray = (val) => {
    if (!val) return [];
    if (Array.isArray(val)) return val;
    // backend stores as semicolon-joined string
    return String(val).split(/;|\n/).map(s => s.replace(/^[-*•]\s*/, '').trim()).filter(Boolean);
  };

  // naive parser — extracts score and bullet sections from markdown
  const parseAnalysis = (text) => {
    const scoreMatch = text.match(/(\d{1,3})\s*(?:\/\s*100|%|\s*out of)/i);
    const atsScore = scoreMatch ? parseInt(scoreMatch[1]) : 0;
    const strengths = extractSection(text, ['strength', 'positive', 'good']);
    const weaknesses = extractSection(text, ['weakness', 'improve', 'missing', 'lack']);
    const suggestions = extractSection(text, ['suggest', 'recommend', 'tip', 'action']);
    return { summary: text, atsScore, strengths, weaknesses, suggestions };
  };

  const extractSection = (text, keywords) => {
    const lines = text.split('\n');
    const results = [];
    let inSection = false;
    for (const line of lines) {
      const lower = line.toLowerCase();
      if (keywords.some(k => lower.includes(k))) { inSection = true; continue; }
      if (inSection && line.match(/^[-*•]\s+/)) results.push(line.replace(/^[-*•]\s+/, ''));
      else if (inSection && line.match(/^#+\s/)) inSection = false;
    }
    return results.slice(0, 5);
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title="My Resume" subtitle="Upload, analyze and track your resume" />
        <div className="page-body">
          {alert && (
            <div className={`alert alert-${alert.type === 'error' ? 'error' : 'success'}`}>
              {alert.msg}
              <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setAlert(null)}>✕</button>
            </div>
          )}

          <div className="resume-layout">
            {/* Left Column */}
            <div className="resume-left">
              {/* Upload */}
              <div
                className={`upload-zone ${drag ? 'drag-over' : ''}`}
                onDragOver={e => { e.preventDefault(); setDrag(true); }}
                onDragLeave={() => setDrag(false)}
                onDrop={handleDrop}
                onClick={() => fileRef.current.click()}
              >
                <input ref={fileRef} type="file" accept=".pdf,.doc,.docx" hidden onChange={e => uploadFile(e.target.files[0])} />
                <div className="upload-icon-wrap">
                  {uploading ? <span className="spinner" /> : <Upload size={28} color="#2D7DD2" />}
                </div>
                <p className="upload-title">{uploading ? 'Uploading...' : 'Drag & drop your resume'}</p>
                <p className="upload-sub">PDF or DOCX • Max 5MB</p>
                <button className="btn btn-outline btn-sm" style={{ marginTop: 12 }} onClick={e => { e.stopPropagation(); fileRef.current.click(); }}>
                  Browse Files
                </button>
              </div>

              {/* Current Resume */}
              {resume && (
                <div className="card" style={{ marginTop: 16 }}>
                  <div className="card-header">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="stat-icon-wrap stat-icon-blue" style={{ width: 36, height: 36 }}>
                        <FileText size={16} />
                      </div>
                      <div>
                        <div className="card-title" style={{ fontSize: 13 }}>{resume.originalFileName || resume.fileName || 'Resume'}</div>
                        <div className="card-subtitle">{resume.uploadedAt ? new Date(resume.uploadedAt).toLocaleDateString() : 'Uploaded'}</div>
                      </div>
                    </div>
                    <button className="btn btn-accent" onClick={handleAnalyze} disabled={analyzing}>
                      {analyzing ? <><span className="spinner" /> Analyzing...</> : <><RefreshCw size={14} /> Analyze with AI</>}
                    </button>
                  </div>
                </div>
              )}

              {/* Analysis Result */}
              {analysis && (
                <div className="card" style={{ marginTop: 16 }}>
                  <div className="card-header">
                    <div className="card-title">AI Analysis Result</div>
                    <CircleProgress value={analysis.atsScore || 0} size={72} stroke={7} color="#2D7DD2" label="ATS" />
                  </div>

                  {analysis.strengths?.length > 0 && (
                    <div className="analysis-section">
                      <div className="analysis-section-title green"><CheckCircle size={14} /> Strengths</div>
                      {analysis.strengths.map((s, i) => (
                        <div key={i} className="analysis-bullet green">• {s}</div>
                      ))}
                    </div>
                  )}

                  {analysis.weaknesses?.length > 0 && (
                    <div className="analysis-section">
                      <div className="analysis-section-title red"><XCircle size={14} /> Weaknesses</div>
                      {analysis.weaknesses.map((s, i) => (
                        <div key={i} className="analysis-bullet red">• {s}</div>
                      ))}
                    </div>
                  )}

                  {analysis.suggestions?.length > 0 && (
                    <div className="analysis-section">
                      <div className="analysis-section-title blue"><Lightbulb size={14} /> Suggestions</div>
                      {analysis.suggestions.map((s, i) => (
                        <div key={i} className="analysis-bullet blue">• {s}</div>
                      ))}
                    </div>
                  )}

                  {!analysis.strengths?.length && !analysis.weaknesses?.length && (
                    <div className="md-body" style={{ marginTop: 8 }}>
                      {analysis.summary?.slice(0, 400)}...
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Right Column — History */}
            <div className="resume-right">
              <div className="card">
                <div className="card-header">
                  <div className="card-title">Resume History</div>
                  <span className="badge badge-gray">{history.length}</span>
                </div>
                {history.length === 0 ? (
                  <div className="empty-state"><FileText size={32} style={{ color: 'var(--text-3)', marginBottom: 8 }} /><p>No history yet</p></div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {history.map(r => (
                      <div key={r.id} className="resume-history-item">
                        <div className="stat-icon-wrap stat-icon-blue" style={{ width: 32, height: 32, flexShrink: 0 }}>
                          <FileText size={14} />
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <p style={{ fontSize: 13, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {r.originalFileName || r.fileName || r.id}
                          </p>
                          <p style={{ fontSize: 11, color: 'var(--text-2)' }}>
                            {r.uploadedAt ? new Date(r.uploadedAt).toLocaleDateString() : ''}
                          </p>
                        </div>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>
                          <Trash2 size={12} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
