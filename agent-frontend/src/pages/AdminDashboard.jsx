import { useState, useEffect } from 'react';
import { Briefcase, Users, TrendingUp, Eye } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import Topbar from '../components/Topbar';
import api from '../api/axios';

export default function AdminDashboard() {
  const [stats, setStats] = useState({ jobs: 0, users: 0 });

  useEffect(() => {
    api.get('/job').then(r => setStats(s => ({ ...s, jobs: r.data.length }))).catch(() => {});
    api.get('/auth/get/USER').then(r => setStats(s => ({ ...s, users: r.data.length }))).catch(() => {});
  }, []);

  return (
    <div className="app-shell">
      <Sidebar />
      <div className="main-area">
        <Topbar title="Admin Dashboard" subtitle="Platform overview and management" />
        <div className="page-body">
          <div className="dashboard-stats">
            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-blue"><Briefcase size={20} /></div>
              <div className="stat-info">
                <div className="stat-value">{stats.jobs}</div>
                <div className="stat-label">Total Jobs Posted</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-green"><Users size={20} /></div>
              <div className="stat-info">
                <div className="stat-value">{stats.users}</div>
                <div className="stat-label">Registered Users</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-orange"><TrendingUp size={20} /></div>
              <div className="stat-info">
                <div className="stat-value">—</div>
                <div className="stat-label">Active Sessions</div>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon-wrap stat-icon-purple"><Eye size={20} /></div>
              <div className="stat-info">
                <div className="stat-value">—</div>
                <div className="stat-label">Total AI Chats</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
