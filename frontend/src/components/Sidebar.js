import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar() {
  const { user, logout, isAdmin, bossUnlocked } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">⬡ CrudLogin</div>

      <div className="sidebar-user">
        <div className="sidebar-username">{user?.username}</div>
        <div className="sidebar-role">{isAdmin() ? 'Administrator' : 'User'}</div>
      </div>

      <nav>
        <NavLink to="/dashboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          ◈ Dashboard
        </NavLink>
        <NavLink to="/game" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
          ◎ Arkanoid
        </NavLink>
        {bossUnlocked && (
          <NavLink to="/boss" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            ⚡ Boss Fight
          </NavLink>
        )}
        {isAdmin() && (
          <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            ◉ Admin Panel
          </NavLink>
        )}
      </nav>

      <div className="sidebar-bottom">
        <button className="btn btn-ghost btn-sm" style={{ width: '100%' }} onClick={handleLogout}>
          ← Sign out
        </button>
      </div>
    </aside>
  );
}
