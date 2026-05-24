import { useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, FileText, Briefcase, TrendingUp,
  Mic, DollarSign, MessageSquare, History, LogOut, Zap
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const userNav = [
  { label: 'Dashboard',      icon: LayoutDashboard, path: '/dashboard' },
  { label: 'My Resume',      icon: FileText,         path: '/resume' },
  { label: 'Job Search',     icon: Briefcase,        path: '/jobs' },
  { label: 'Skill Gap',      icon: TrendingUp,       path: '/skill-gap' },
  { label: 'Mock Interview', icon: Mic,              path: '/interview' },
  { label: 'Salary Advisor', icon: DollarSign,       path: '/salary' },
  { label: 'AI Chat',        icon: MessageSquare,    path: '/chat' },
  { label: 'History',        icon: History,          path: '/history' },
];

const adminNav = [
  { label: 'Dashboard', icon: LayoutDashboard, path: '/admin' },
  { label: 'Manage Jobs', icon: Briefcase,     path: '/admin/jobs' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const nav = user?.role === 'ADMIN' ? adminNav : userNav;

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-inner">
          <div className="sidebar-logo-icon"><Zap size={18} color="#1E3A5F" /></div>
          <div className="sidebar-logo-text">
            <h2>CareerCoach AI</h2>
            <span>Powered by AI</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">Main Menu</div>
        {nav.map(({ label, icon: Icon, path }) => (
          <button
            key={path}
            className={`nav-item ${location.pathname === path ? 'active' : ''}`}
            onClick={() => navigate(path)}
          >
            <Icon className="nav-icon" />
            {label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <button className="nav-item" onClick={() => { logout(); navigate('/login'); }}>
          <LogOut className="nav-icon" />
          Logout
        </button>
      </div>
    </aside>
  );
}
