import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Jobs from './pages/Jobs';
import Resume from './pages/Resume';
import SkillGap from './pages/SkillGap';
import Chat from './pages/Chat';
import Interview from './pages/Interview';
import Salary from './pages/Salary';
import History from './pages/History';
import AdminDashboard from './pages/AdminDashboard';
import AdminJobs from './pages/AdminJobs';
import './index.css';
import './App.css';

function PrivateRoute({ children, adminOnly = false }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'ADMIN') return <Navigate to="/dashboard" />;
  return children;
}

function AppRoutes() {
  const { user } = useAuth();
  const home = user ? (user.role === 'ADMIN' ? '/admin' : '/dashboard') : '/login';
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={home} /> : <Login />} />
      <Route path="/dashboard"  element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      <Route path="/jobs"       element={<PrivateRoute><Jobs /></PrivateRoute>} />
      <Route path="/resume"     element={<PrivateRoute><Resume /></PrivateRoute>} />
      <Route path="/skill-gap"  element={<PrivateRoute><SkillGap /></PrivateRoute>} />
      <Route path="/chat"       element={<PrivateRoute><Chat /></PrivateRoute>} />
      <Route path="/interview"  element={<PrivateRoute><Interview /></PrivateRoute>} />
      <Route path="/salary"     element={<PrivateRoute><Salary /></PrivateRoute>} />
      <Route path="/history"    element={<PrivateRoute><History /></PrivateRoute>} />
      <Route path="/admin"      element={<PrivateRoute adminOnly><AdminDashboard /></PrivateRoute>} />
      <Route path="/admin/jobs" element={<PrivateRoute adminOnly><AdminJobs /></PrivateRoute>} />
      <Route path="*"           element={<Navigate to={home} />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
