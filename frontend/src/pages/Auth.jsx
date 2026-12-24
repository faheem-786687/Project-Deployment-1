import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Droplets,
  ArrowRight,
  ShieldCheck,
  Activity,
  AlertTriangle,
  Eye,
  EyeOff,
  LoaderCircle,
  Sun,
  Moon,
  Waves,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Notice, RippleButton } from '../components/Ui';
import { errorMessage } from '../services/api';

export default function Auth({ mode = 'login' }) {
  const isLogin = mode === 'login';
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login, register } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const toast = useToast();
  const nav = useNavigate();

  const change = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      if (isLogin) {
        await login({ email: form.email, password: form.password });
        toast?.success('Welcome back to AquaGuard.');
      } else {
        await register(form);
        toast?.success('Workspace account created.');
      }
      nav('/');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="authpage">
      <div className="auth-theme-corner">
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      {/* Showcase Panel */}
      <div className="authvisual">
        <div className="sonar-rings" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>

        <div className="authbrand">
          <div className="brandmark">
            <Droplets size={22} />
          </div>
          AquaGuard
        </div>

        <div className="visualcopy">
          <span className="auth-tag">
            <Waves size={13} /> WATER INTELLIGENCE PLATFORM
          </span>
          <h1>
            Every drop.
            <br />
            <em>Under control.</em>
          </h1>
          <p>
            Turn water telemetry into clear operational decisions. Detect anomalies early,
            understand consumption trends, and protect every resource across your network.
          </p>

          <div className="auth-features">
            <div className="auth-feature-card">
              <div className="auth-feature-icon">
                <Activity size={19} />
              </div>
              <div>
                <b>Live Flow & Pressure Monitoring</b>
                <small>Track real telemetry reported by every connected sensor</small>
              </div>
            </div>
            <div className="auth-feature-card">
              <div className="auth-feature-icon">
                <AlertTriangle size={19} />
              </div>
              <div>
                <b>Threshold-Based Leak Detection</b>
                <small>Instant alerts when flow spikes or pressure drops below limits</small>
              </div>
            </div>
            <div className="auth-feature-card">
              <div className="auth-feature-icon">
                <ShieldCheck size={19} />
              </div>
              <div>
                <b>Role-Based Workspace Security</b>
                <small>JWT authentication with admin, operator, and viewer permissions</small>
              </div>
            </div>
          </div>
        </div>

        <div className="authfoot">SMART WATER · SUSTAINABLE INFRASTRUCTURE</div>

        {/* Rolling Liquid Water Waves */}
        <div className="auth-waves" aria-hidden="true">
          <svg className="auth-wave-svg back" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d="M0,56 C240,110 480,2 720,56 C960,110 1200,2 1440,56 C1680,110 1920,2 2160,56 C2400,110 2640,2 2880,56 L2880,120 L0,120 Z" />
          </svg>
          <svg className="auth-wave-svg front" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d="M0,62 C180,10 360,114 540,62 C720,10 900,114 1080,62 C1260,10 1350,86 1440,62 C1620,10 1800,114 1980,62 C2160,10 2340,114 2520,62 C2700,10 2790,86 2880,62 L2880,120 L0,120 Z" />
          </svg>
        </div>
      </div>

      {/* Auth Form Panel */}
      <div className="authformwrap">
        <div className="ambient-bg" aria-hidden="true" style={{ opacity: 0.55 }}>
          <div className="ambient-orb orb-2" />
        </div>

        <div className="auth-form-waves" aria-hidden="true">
          <svg className="auth-wave-svg back" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d="M0,58 C240,108 480,8 720,58 C960,108 1200,8 1440,58 C1680,108 1920,8 2160,58 C2400,108 2640,8 2880,58 L2880,120 L0,120 Z" />
          </svg>
          <svg className="auth-wave-svg front" viewBox="0 0 2880 120" preserveAspectRatio="none">
            <path d="M0,68 C180,18 360,114 540,68 C720,18 900,114 1080,68 C1260,18 1350,88 1440,68 C1620,18 1800,114 1980,68 C2160,18 2340,114 2520,68 C2700,18 2790,88 2880,68 L2880,120 L0,120 Z" />
          </svg>
        </div>

        <div className="auth-card auth-card-liquid">
          <div className="mobilebrand">
            <div className="brandmark">
              <Droplets size={20} />
            </div>
            AquaGuard
          </div>

          <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
            <Link to="/login" className={`auth-tab ${isLogin ? 'active' : ''}`}>
              Sign in
            </Link>
            <Link to="/register" className={`auth-tab ${!isLogin ? 'active' : ''}`}>
              Create account
            </Link>
          </div>

          <div key={mode} className="auth-mode-switch">
          <span className="eyebrow">
            <span className="eyebrow-dot" />
            {isLogin ? 'WELCOME BACK' : 'GET STARTED'}
          </span>
          <h2>{isLogin ? 'Sign in to workspace' : 'Create your account'}</h2>
          <p className="muted">
            {isLogin
              ? 'Access your water operations command center.'
              : 'The first registered account becomes the system administrator.'}
          </p>

          <Notice error={error} />

          <form className="formstack" onSubmit={submit}>
            {!isLogin && (
              <label>
                Full name
                <input
                  name="name"
                  value={form.name}
                  onChange={change}
                  minLength="2"
                  required
                  placeholder="Your full name"
                  autoComplete="name"
                />
              </label>
            )}
            <label>
              Email address
              <input
                name="email"
                type="email"
                value={form.email}
                onChange={change}
                required
                placeholder="name@company.com"
                autoComplete="email"
              />
            </label>
            <label>
              Password
              <div className="input-with-icon">
                <input
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={change}
                  minLength="8"
                  required
                  placeholder="At least 8 characters"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                />
                <button
                  type="button"
                  className="input-eye"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            <RippleButton type="submit" className="primary full" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle size={17} className="spin" /> Please wait…
                </>
              ) : (
                <>
                  {isLogin ? 'Sign in' : 'Create account'}
                  <ArrowRight size={17} className="arrow-move" />
                </>
              )}
            </RippleButton>
          </form>

          <div className="authswitch">
            {isLogin ? 'New to AquaGuard? ' : 'Already have an account? '}
            <Link to={isLogin ? '/register' : '/login'}>
              {isLogin ? 'Create account' : 'Sign in'}
            </Link>
          </div>

          <div className="authsecure">
            <ShieldCheck size={15} /> Encrypted session · Role-based permissions
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}
