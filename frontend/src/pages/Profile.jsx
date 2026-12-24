import React, { useMemo, useState } from 'react';
import { PageHead, Notice, RippleButton, SpotlightCard } from '../components/Ui';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import api, { errorMessage } from '../services/api';
import { ShieldCheck, Eye, EyeOff, Save, KeyRound, LoaderCircle, UserCheck } from 'lucide-react';

function passwordScore(pw) {
  if (!pw) return 0;
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return score;
}

const scoreLabels = ['', 'Weak', 'Fair', 'Strong', 'Excellent'];

export default function Profile() {
  const { user, setUser } = useAuth();
  const toast = useToast();

  const [name, setName] = useState(user?.name || '');
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [showCur, setShowCur] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [err, setErr] = useState('');
  const [busyProfile, setBusyProfile] = useState(false);
  const [busyPass, setBusyPass] = useState(false);

  const score = useMemo(() => passwordScore(next), [next]);

  const profile = async (e) => {
    e.preventDefault();
    setBusyProfile(true);
    setErr('');
    try {
      await api.put('/auth/profile', { name });
      const u = { ...user, name };
      setUser(u);
      localStorage.setItem('aquaguard_user', JSON.stringify(u));
      toast?.success('Profile updated successfully.');
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusyProfile(false);
    }
  };

  const password = async (e) => {
    e.preventDefault();
    setBusyPass(true);
    setErr('');
    try {
      await api.put('/auth/password', { currentPassword: current, newPassword: next });
      setCurrent('');
      setNext('');
      toast?.success('Password changed successfully.');
    } catch (e) {
      setErr(errorMessage(e));
    } finally {
      setBusyPass(false);
    }
  };

  return (
    <>
      <PageHead
        kicker="ACCOUNT"
        title="Profile & settings"
        description="Manage your workspace identity, role details, and access credentials."
      />

      <Notice error={err} />

      <div className="profile-banner">
        <div className="profile-avatar-lg">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
        <div>
          <h2>{user?.name}</h2>
          <p>{user?.email}</p>
        </div>
        <span className="profile-role-pill">
          <UserCheck size={15} /> {user?.role}
        </span>
      </div>

      <div className="profilegrid">
        <SpotlightCard className="panel">
          <span className="panel-kicker">IDENTITY</span>
          <h3>Personal information</h3>
          <p className="muted" style={{ marginBottom: 18 }}>
            Update how your name appears across AquaGuard.
          </p>
          <form className="formstack" onSubmit={profile}>
            <label>
              Full name
              <input value={name} onChange={(e) => setName(e.target.value)} minLength="2" required />
            </label>
            <label>
              Email address
              <input value={user?.email || ''} disabled />
            </label>
            <label>
              Workspace role
              <input value={user?.role || ''} disabled style={{ textTransform: 'capitalize' }} />
            </label>
            <RippleButton type="submit" className="primary" disabled={busyProfile}>
              {busyProfile ? <LoaderCircle size={15} className="spin" /> : <Save size={15} />}
              {busyProfile ? 'Saving…' : 'Save profile'}
            </RippleButton>
          </form>
        </SpotlightCard>

        <SpotlightCard className="panel">
          <span className="panel-kicker">CREDENTIALS</span>
          <h3>Change password</h3>
          <p className="muted" style={{ marginBottom: 18 }}>
            Use at least 8 characters combining letters, numbers, and symbols.
          </p>
          <form className="formstack" onSubmit={password}>
            <label>
              Current password
              <div className="input-with-icon">
                <input
                  type={showCur ? 'text' : 'password'}
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  required
                  placeholder="Enter current password"
                />
                <button
                  type="button"
                  className="input-eye"
                  onClick={() => setShowCur((v) => !v)}
                  aria-label="Toggle current password visibility"
                >
                  {showCur ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            <label>
              New password
              <div className="input-with-icon">
                <input
                  type={showNew ? 'text' : 'password'}
                  minLength="8"
                  value={next}
                  onChange={(e) => setNext(e.target.value)}
                  required
                  placeholder="Enter new password"
                />
                <button
                  type="button"
                  className="input-eye"
                  onClick={() => setShowNew((v) => !v)}
                  aria-label="Toggle new password visibility"
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {next && (
              <div className="strength-meter">
                <div className={`strength-bars s${score}`}>
                  <span />
                  <span />
                  <span />
                  <span />
                </div>
                <small>Strength: {scoreLabels[score]}</small>
              </div>
            )}

            <RippleButton type="submit" className="primary" disabled={busyPass}>
              {busyPass ? <LoaderCircle size={15} className="spin" /> : <KeyRound size={15} />}
              {busyPass ? 'Updating…' : 'Update password'}
            </RippleButton>
          </form>
        </SpotlightCard>
      </div>

      <SpotlightCard className="panel securitynote">
        <div className="securitynote-icon">
          <ShieldCheck size={20} />
        </div>
        <div>
          <b>Security note</b>
          <p>
            Keep your account credentials and device API keys private. The first registered user
            receives administrator permissions; subsequent self-registered accounts are assigned
            the operator role.
          </p>
        </div>
      </SpotlightCard>
    </>
  );
}
