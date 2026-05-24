import { useState, useEffect } from 'react';
import { Search, MapPin, Briefcase, DollarSign, TrendingUp, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import api from '../api/axios';

const EXP_LEVELS = ['ENTRY', 'MID', 'SENIOR', 'LEAD'];

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [searchType, setSearchType] = useState('title');
  const [expFilter, setExpFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    setLoading(true);
    try { const { data } = await api.get('/job'); setJobs(data); }
    catch {} finally { setLoading(false); }
  };

  const handleSearch = async (e) => {
    e?.preventDefault();
    if (!search.trim()) return fetchJobs();
    setLoading(true);
    try {
      const { data } = await api.get(`/job/search/${searchType}`, { params: { [searchType]: search } });
      setJobs(data);
    } catch {} finally { setLoading(false); }
  };

  const handleExpFilter = async (level) => {
    if (expFilter === level) { setExpFilter(''); return fetchJobs(); }
    setExpFilter(level);
    setLoading(true);
    try {
      const { data } = await api.get('/job/search/experience', { params: { level } });
      setJobs(data);
    } catch {} finally { setLoading(false); }
  };

  const filtered = jobs;

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title="Job Search" subtitle="Find your next opportunity" />
        <div className="page-body">

          {/* Search Bar */}
          <div className="jobs-search-bar">
            <div className="jobs-search-input-wrap">
              <Search size={16} className="jobs-search-icon" />
              <input className="form-control jobs-search-input" placeholder="Search by job title, company..."
                value={search} onChange={e => setSearch(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()} />
            </div>
            <select className="form-control" style={{ width: 140 }} value={searchType} onChange={e => setSearchType(e.target.value)}>
              <option value="title">By Title</option>
              <option value="location">By Location</option>
            </select>
            <button className="btn btn-primary" onClick={handleSearch}><Search size={14} /> Search</button>
            {search && <button className="btn btn-ghost" onClick={() => { setSearch(''); fetchJobs(); }}><X size={14} /></button>}
          </div>

          {/* Filter Chips */}
          <div className="filter-chips">
            <span style={{ fontSize: 12, color: 'var(--text-2)', fontWeight: 600 }}>Experience:</span>
            {EXP_LEVELS.map(l => (
              <button key={l} className={`filter-chip ${expFilter === l ? 'active' : ''}`} onClick={() => handleExpFilter(l)}>
                {l}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ textAlign: 'center', padding: 48 }}><span className="spinner" style={{ width: 32, height: 32 }} /></div>
          ) : filtered.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon">💼</div><h3>No jobs found</h3><p>Try a different search</p></div>
          ) : (
            <div className="jobs-grid">
              {filtered.map(job => (
                <div key={job.id} className={`job-card ${selected?.id === job.id ? 'selected' : ''}`} onClick={() => setSelected(job)}>
                  <div className="job-card-header">
                    <div className="job-company-logo">{job.company?.slice(0, 2).toUpperCase()}</div>
                    <div>
                      <h3 className="job-title">{job.title}</h3>
                      <p className="job-company-name">{job.company}</p>
                    </div>
                  </div>
                  <div className="job-meta-row">
                    <span className="job-meta-item"><MapPin size={12} /> {job.location}</span>
                    <span className="job-meta-item"><Briefcase size={12} /> {job.experienceLevel}</span>
                  </div>
                  <div className="job-meta-row">
                    <span className="job-salary"><DollarSign size={12} /> {job.salaryRange}</span>
                  </div>
                  <div className="job-skills">
                    {job.requiredSkills?.slice(0, 3).map(s => <span key={s} className="tag tag-blue">{s}</span>)}
                    {job.requiredSkills?.length > 3 && <span className="tag tag-gray">+{job.requiredSkills.length - 3}</span>}
                  </div>
                  <button className="btn btn-outline btn-sm btn-full" style={{ marginTop: 12 }}
                    onClick={e => { e.stopPropagation(); navigate('/skill-gap', { state: { job } }); }}>
                    <TrendingUp size={13} /> Check Skill Gap
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Job Detail Modal */}
          {selected && (
            <div className="job-modal-overlay" onClick={() => setSelected(null)}>
              <div className="job-modal" onClick={e => e.stopPropagation()}>
                <button className="job-modal-close" onClick={() => setSelected(null)}><X size={18} /></button>
                <div className="job-modal-header">
                  <div className="job-company-logo lg">{selected.company?.slice(0, 2).toUpperCase()}</div>
                  <div>
                    <h2>{selected.title}</h2>
                    <p style={{ color: 'var(--text-2)', fontSize: 14 }}>{selected.company}</p>
                  </div>
                </div>
                <div className="job-modal-meta">
                  <span className="badge badge-blue"><MapPin size={11} /> {selected.location}</span>
                  <span className="badge badge-orange"><Briefcase size={11} /> {selected.experienceLevel}</span>
                  <span className="badge badge-green"><DollarSign size={11} /> {selected.salaryRange}</span>
                </div>
                <h4 style={{ margin: '16px 0 8px', fontSize: 13, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description</h4>
                <p style={{ fontSize: 13.5, lineHeight: 1.7, color: 'var(--text)' }}>{selected.jobDescription}</p>
                <h4 style={{ margin: '16px 0 8px', fontSize: 13, color: 'var(--text-2)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Required Skills</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selected.requiredSkills?.map(s => <span key={s} className="tag tag-blue">{s}</span>)}
                </div>
                <div style={{ marginTop: 20, display: 'flex', gap: 10 }}>
                  <button className="btn btn-accent" onClick={() => navigate('/skill-gap', { state: { job: selected } })}>
                    <TrendingUp size={14} /> Check Skill Gap
                  </button>
                  <button className="btn btn-ghost" onClick={() => setSelected(null)}>Close</button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
