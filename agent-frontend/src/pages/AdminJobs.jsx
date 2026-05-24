import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import api from '../api/axios';

const empty = { title: '', company: '', location: '', experienceLevel: '', salaryRange: '', jobDescription: '', requiredSkills: '' };

export default function AdminJobs() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(empty);
  const [editId, setEditId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => { fetchJobs(); }, []);

  const fetchJobs = async () => {
    try { const { data } = await api.get('/job'); setJobs(data); } catch {}
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, requiredSkills: form.requiredSkills.split(',').map(s => s.trim()).filter(Boolean) };
    try {
      if (editId) { await api.put(`/job/${editId}`, payload); setAlert({ type: 'success', msg: 'Job updated!' }); }
      else { await api.post('/job', payload); setAlert({ type: 'success', msg: 'Job posted!' }); }
      setForm(empty); setEditId(null); setShowForm(false); fetchJobs();
    } catch (err) { setAlert({ type: 'error', msg: err.response?.data?.message || 'Error' }); }
  };

  const handleEdit = (job) => {
    setForm({ ...job, requiredSkills: job.requiredSkills?.join(', ') || '' });
    setEditId(job.id); setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try { await api.delete(`/job/${id}`); fetchJobs(); setAlert({ type: 'success', msg: 'Deleted.' }); } catch {}
  };

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title="Manage Jobs" subtitle="Post and manage job listings" />
        <div className="page-body">
          {alert && (
            <div className={`alert alert-${alert.type === 'error' ? 'error' : 'success'}`}>
              {alert.msg}
              <button style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer' }} onClick={() => setAlert(null)}>✕</button>
            </div>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
            <button className="btn btn-primary" onClick={() => { setShowForm(!showForm); setForm(empty); setEditId(null); }}>
              {showForm ? <><X size={14} /> Cancel</> : <><Plus size={14} /> Post New Job</>}
            </button>
          </div>

          {showForm && (
            <div className="card" style={{ marginBottom: 24 }}>
              <div className="card-title" style={{ marginBottom: 20 }}>{editId ? 'Edit Job' : 'Post New Job'}</div>
              <form onSubmit={handleSubmit}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div className="form-group">
                    <label className="form-label">Job Title</label>
                    <input className="form-control" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company</label>
                    <input className="form-control" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Location</label>
                    <input className="form-control" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Experience Level</label>
                    <select className="form-control" value={form.experienceLevel} onChange={e => setForm({ ...form, experienceLevel: e.target.value })}>
                      <option value="">Select</option>
                      <option value="ENTRY">Entry</option>
                      <option value="MID">Mid</option>
                      <option value="SENIOR">Senior</option>
                      <option value="LEAD">Lead</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Salary Range</label>
                    <input className="form-control" placeholder="e.g. $80k - $120k" value={form.salaryRange} onChange={e => setForm({ ...form, salaryRange: e.target.value })} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Required Skills (comma separated)</label>
                    <input className="form-control" placeholder="Java, Spring Boot, AWS" value={form.requiredSkills} onChange={e => setForm({ ...form, requiredSkills: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Job Description</label>
                  <textarea className="form-control" rows={4} value={form.jobDescription} onChange={e => setForm({ ...form, jobDescription: e.target.value })} required />
                </div>
                <button type="submit" className="btn btn-primary">{editId ? 'Update Job' : 'Post Job'}</button>
              </form>
            </div>
          )}

          <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
            {jobs.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon">💼</div><h3>No jobs posted</h3><p>Click "Post New Job" to add one</p></div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Title</th><th>Company</th><th>Location</th><th>Level</th><th>Salary</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {jobs.map(job => (
                    <tr key={job.id}>
                      <td style={{ fontWeight: 600 }}>{job.title}</td>
                      <td>{job.company}</td>
                      <td>{job.location}</td>
                      <td><span className="badge badge-blue">{job.experienceLevel}</span></td>
                      <td style={{ color: 'var(--accent)', fontWeight: 600 }}>{job.salaryRange}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-outline btn-sm" onClick={() => handleEdit(job)}><Pencil size={12} /></button>
                          <button className="btn btn-danger btn-sm" onClick={() => handleDelete(job.id)}><Trash2 size={12} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
