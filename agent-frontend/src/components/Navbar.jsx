import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isActive = (path) => location.pathname === path ? 'active' : '';

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <span className="logo-icon">🤖</span>
        <span>CareerAgent AI</span>
      </div>
      <div className="nav-links">
        {user?.role === 'ADMIN' ? (
          <>
            <Link to="/admin" className={isActive('/admin')}>Dashboard</Link>
            <Link to="/admin/jobs" className={isActive('/admin/jobs')}>Manage Jobs</Link>
          </>
        ) : (
          <>
            <Link to="/dashboard" className={isActive('/dashboard')}>Dashboard</Link>
            <Link to="/jobs" className={isActive('/jobs')}>Jobs</Link>
            <Link to="/resume" className={isActive('/resume')}>Resume</Link>
            <Link to="/chat" className={isActive('/chat')}>AI Chat</Link>
            <Link to="/interview" className={isActive('/interview')}>Interview</Link>
            <Link to="/salary" className={isActive('/salary')}>Salary</Link>
          </>
        )}
      </div>
      <div className="nav-user">
        <span className="user-name">👤 {user?.username}</span>
        <button onClick={handleLogout} className="btn-logout">Logout</button>
      </div>
    </nav>
  );
}
