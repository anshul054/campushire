import React from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LayoutDashboard, PlusCircle, Briefcase, LogOut } from 'lucide-react';

const navItems = [
  { to: '/recruiter/dashboard', icon: <LayoutDashboard size={18} />, label: 'Dashboard' },
  { to: '/recruiter/post-job', icon: <PlusCircle size={18} />, label: 'Post a Job' },
  { to: '/recruiter/my-jobs', icon: <Briefcase size={18} />, label: 'My Job Postings' },
];

export default function RecruiterLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <span>CampusHire</span>
          <small>Recruiter Portal</small>
        </div>
        <nav className="sidebar-nav">
          {navItems.map(item => (
            <NavLink key={item.to} to={item.to}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
              {item.icon} {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.charAt(0).toUpperCase()}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">Recruiter</div>
            </div>
          </div>
          <button className="nav-item" onClick={handleLogout} style={{ color: 'var(--red)', marginTop: 4 }}>
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>
      <main className="main-content"><Outlet /></main>
    </div>
  );
}
