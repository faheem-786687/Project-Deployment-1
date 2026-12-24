import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Search,
  LayoutDashboard,
  Droplets,
  Radio,
  AlertTriangle,
  BarChart3,
  Settings,
  Sun,
  Moon,
  LogOut,
  CornerDownLeft,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { useAuth } from '../context/AuthContext';

export default function CommandPalette({ open, onClose }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef(null);
  const nav = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { logout } = useAuth();

  const items = useMemo(
    () => [
      { id: 'overview', label: 'Go to Overview', group: 'Navigate', icon: LayoutDashboard, action: () => nav('/') },
      { id: 'sites', label: 'Manage Water Sites', group: 'Navigate', icon: Droplets, action: () => nav('/sites') },
      { id: 'devices', label: 'Manage Sensors & Devices', group: 'Navigate', icon: Radio, action: () => nav('/devices') },
      { id: 'alerts', label: 'Inspect Leak Alerts', group: 'Navigate', icon: AlertTriangle, action: () => nav('/alerts') },
      { id: 'readings', label: 'Explore Water Usage', group: 'Navigate', icon: BarChart3, action: () => nav('/readings') },
      { id: 'profile', label: 'Profile & Settings', group: 'Navigate', icon: Settings, action: () => nav('/profile') },
      {
        id: 'theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        group: 'Preferences',
        icon: theme === 'dark' ? Sun : Moon,
        action: toggleTheme,
      },
      {
        id: 'logout',
        label: 'Sign out of AquaGuard',
        group: 'Account',
        icon: LogOut,
        action: () => {
          logout();
          nav('/login');
        },
      },
    ],
    [nav, theme, toggleTheme, logout]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => `${i.label} ${i.group}`.toLowerCase().includes(q));
  }, [items, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelected((s) => (filtered.length ? (s + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelected((s) => (filtered.length ? (s - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[selected]) {
        e.preventDefault();
        filtered[selected].action();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, selected, onClose]);

  if (!open) return null;

  return (
    <div
      className="modalback"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
    >
      <div className="cmd-modal">
        <div className="cmd-input-row">
          <Search size={18} />
          <input
            ref={inputRef}
            placeholder="Jump to page or run an action…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <div className="cmd-list">
          {filtered.length ? (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`cmd-item ${idx === selected ? 'selected' : ''}`}
                  onMouseEnter={() => setSelected(idx)}
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                >
                  <Icon size={17} />
                  <span>{item.label}</span>
                  <small>{item.group}</small>
                </button>
              );
            })
          ) : (
            <div style={{ padding: '26px', textAlign: 'center', fontSize: 13, color: 'var(--text-muted)' }}>
              No matching commands
            </div>
          )}
        </div>
        <div className="cmd-foot">
          <span>Use ↑ ↓ to navigate · Esc to close</span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <CornerDownLeft size={12} /> Enter to open
          </span>
        </div>
      </div>
    </div>
  );
}
