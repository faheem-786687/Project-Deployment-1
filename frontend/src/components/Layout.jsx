import React, { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Droplets,
  Radio,
  AlertTriangle,
  BarChart3,
  Settings,
  LogOut,
  ShieldCheck,
  Search,
  Sun,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import CommandPalette from './CommandPalette';
import WaterScenery from './WaterScenery';

const links = [
  ['/', 'Overview', LayoutDashboard],
  ['/sites', 'Water sites', Droplets],
  ['/devices', 'Sensors', Radio],
  ['/alerts', 'Leak alerts', AlertTriangle],
  ['/readings', 'Water usage', BarChart3],
  ['/profile', 'Settings', Settings],
];

const routeTitles = {
  '/': { crumb: 'Network', title: 'Water Operations Overview' },
  '/sites': { crumb: 'Infrastructure', title: 'Monitoring Sites' },
  '/devices': { crumb: 'Hardware', title: 'Sensors & Devices' },
  '/alerts': { crumb: 'Incidents', title: 'Leakage Alerts' },
  '/readings': { crumb: 'Telemetry', title: 'Water Usage Analytics' },
  '/profile': { crumb: 'Account', title: 'Profile & Settings' },
};

export default function Layout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const nav = useNavigate();
  const loc = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);

  const meta = routeTitles[loc.pathname] || { crumb: 'AquaGuard', title: 'Water Intelligence' };

  useEffect(() => {
    setMobileOpen(false);
  }, [loc.pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const handleLogout = () => {
    logout();
    nav('/login');
  };

  return (
    <div className={`shell ${collapsed ? 'collapsed' : ''} ${mobileOpen ? 'mobile-open' : ''}`}>
      {/* Animated Ambient Water Infrastructure & Leakage Scenery */}
      <WaterScenery />

      {/* Mobile Backdrop */}
      <div
        className="sidebar-backdrop"
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      {/* Floating Glass Sidebar */}
      <aside className="sidebar" aria-label="Primary navigation">
        <div className="brand-row">
          <Link to="/" className="brand">
            <div className="brandmark">
              <Droplets size={21} />
            </div>
            <div className="brand-text">
              <b>AquaGuard</b>
              <small>HYDRO INTELLIGENCE</small>
            </div>
          </Link>
          <button
            type="button"
            className="collapse-btn"
            onClick={() => setCollapsed((v) => !v)}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen size={15} /> : <PanelLeftClose size={15} />}
          </button>
          <button
            type="button"
            className="mobile-close-btn"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={16} />
          </button>
        </div>

        <div className="workspace-pill">
          <span className="pulse-dot" />
          <span>Water network live</span>
        </div>

        <div className="nav-group-label">Navigation</div>
        <nav>
          {links.map(([to, label, Icon]) => (
            <NavLink
              end={to === '/'}
              to={to}
              key={to}
              title={collapsed ? label : undefined}
              className={({ isActive }) => (isActive ? 'navlink active' : 'navlink')}
            >
              <Icon size={18} />
              <span className="nav-label">{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="secure-card">
            <ShieldCheck size={18} />
            <div className="secure-card-copy">
              <b>Secure access</b>
              <small>Role: {user?.role}</small>
            </div>
          </div>
          <button type="button" className="logout-btn" onClick={handleLogout} title="Sign out">
            <LogOut size={18} />
            <span className="logout-label">Sign out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-btn"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu size={19} />
            </button>
            <div>
              <div className="topbar-crumb">AquaGuard / {meta.crumb}</div>
              <div className="top-title">{meta.title}</div>
            </div>
          </div>

          <div className="topbar-right">
            <button
              type="button"
              className="cmd-trigger"
              onClick={() => setCmdOpen(true)}
              aria-label="Open quick search"
            >
              <Search size={14} />
              <span className="cmd-trigger-label">Quick jump…</span>
              <kbd>Ctrl K</kbd>
            </button>

            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
            </button>

            <Link to="/profile" className="userchip" title="Profile & settings">
              <div className="avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
              <div className="userchip-info">
                <b>{user?.name}</b>
                <small>{user?.role}</small>
              </div>
            </Link>
          </div>
        </header>

        <section className="page">
          <div key={loc.pathname} className="page-transition">
            <Outlet />
          </div>
        </section>

        <footer className="footer">
          <span>© {new Date().getFullYear()} AquaGuard · Protecting every drop through smarter monitoring</span>
          <span className="footer-dot">
            <span className="pulse-dot" style={{ width: 6, height: 6 }} />
            Real database telemetry only
          </span>
        </footer>
      </main>

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
