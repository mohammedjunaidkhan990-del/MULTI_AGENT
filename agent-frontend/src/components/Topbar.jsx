import { Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Topbar({ title, subtitle }) {
  const { user } = useAuth();
  const initials = user?.username?.slice(0, 2).toUpperCase() || 'U';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      <div className="topbar-right">
        <button className="btn-icon"><Bell size={16} /></button>
        <div className="topbar-user-info">
          <div className="name">{user?.username}</div>
          <div className="role">{user?.role}</div>
        </div>
        <div className="topbar-avatar">{initials}</div>
      </div>
    </header>
  );
}
