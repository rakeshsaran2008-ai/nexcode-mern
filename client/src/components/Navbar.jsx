import React from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Code2, BookOpen, Terminal, ClipboardCheck, Trophy, LogIn, LogOut, Zap, GraduationCap } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ health }) {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <NavLink to="/" className="brand">
          <span className="brand-icon">
            <Code2 size={20} />
          </span>
          <span>NexCode</span>
        </NavLink>

        <nav className="nav-links" aria-label="Main navigation">
          <NavLink to="/learn" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <GraduationCap size={16} /> Learn
          </NavLink>
          <NavLink to="/languages" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <BookOpen size={16} /> Practices
          </NavLink>
          <NavLink to="/arena" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Terminal size={16} /> Coding Arena
          </NavLink>
          <NavLink to="/tests" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <ClipboardCheck size={16} /> Skill Tests
          </NavLink>
          <NavLink to="/leaderboard" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
            <Trophy size={16} /> Leaderboard
          </NavLink>
        </nav>

        <div className="nav-actions">
          {health && (
            <span className="badge badge-success" title={`API connected (${health.databaseMode})`}>
              ● API: {health.databaseMode === 'mongodb' ? 'MongoDB' : 'JSON Store'}
            </span>
          )}
          {user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span className="badge badge-accent">
                <Zap size={13} /> {user.fullName || user.username} · {user.xp} XP
              </span>
              <button type="button" className="btn btn-sm btn-ghost" onClick={logout}>
                <LogOut size={15} /> Sign Out
              </button>
            </div>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Link to="/login" className="btn btn-sm">
                <LogIn size={15} /> Sign In
              </Link>
              <Link to="/login?mode=signup" className="btn btn-sm btn-primary">
                Create Account
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

