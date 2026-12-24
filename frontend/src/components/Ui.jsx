import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, LoaderCircle, Search, X } from 'lucide-react';

export function Notice({ error, success }) {
  if (!error && !success) return null;
  return (
    <div className={`notice ${error ? 'error' : 'success'}`} role={error ? 'alert' : 'status'}>
      <span className="notice-icon">
        {error ? <AlertCircle size={17} /> : <CheckCircle2 size={17} />}
      </span>
      <span>{error || success}</span>
    </div>
  );
}

export function Empty({ icon: Icon = Search, title = 'Nothing here yet', detail = 'Add a record to get started.', action }) {
  return (
    <div className="empty">
      <div className="empty-icon">
        <span className="empty-ring" aria-hidden="true" />
        <Icon size={22} />
      </div>
      <b>{title}</b>
      <p>{detail}</p>
      {action && <div className="empty-action">{action}</div>}
    </div>
  );
}

export function Loading({ text = 'Loading data…' }) {
  return (
    <div className="loading">
      <span className="loading-orb">
        <LoaderCircle className="spin" size={20} />
      </span>
      <span>{text}</span>
    </div>
  );
}

export function PageHead({ kicker, title, description, action, badge }) {
  return (
    <div className="pagehead">
      <div className="pagehead-copy">
        <div className="eyebrow">
          <span className="eyebrow-dot" aria-hidden="true" />
          {kicker}
          {badge && <span className="eyebrow-badge">{badge}</span>}
        </div>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="pagehead-actions">{action}</div>}
    </div>
  );
}

export function Modal({ title, subtitle, close, children, size = 'md' }) {
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [close]);

  return (
    <div
      className="modalback"
      onMouseDown={(e) => e.target === e.currentTarget && close()}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className={`modal modal-${size}`}>
        <div className="modalhead">
          <div>
            <h2>{title}</h2>
            {subtitle && <p className="modal-sub">{subtitle}</p>}
          </div>
          <button type="button" className="iconbtn modal-close" onClick={close} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmModal({ title, message, confirmLabel = 'Confirm delete', onConfirm, onClose, busy = false, danger = true }) {
  return (
    <Modal title={title} close={onClose} size="sm">
      <p className="confirm-message">{message}</p>
      <div className="modal-footer">
        <button type="button" className="secondary" onClick={onClose} disabled={busy}>
          Cancel
        </button>
        <button
          type="button"
          className={danger ? 'btn-danger' : 'primary'}
          onClick={onConfirm}
          disabled={busy}
        >
          {busy ? <LoaderCircle size={15} className="spin" /> : null}
          {busy ? 'Processing…' : confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function SpotlightCard({ className = '', children, onClick, ...props }) {
  const ref = useRef(null);

  const handleMove = (e) => {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--mx', `${x}px`);
    el.style.setProperty('--my', `${y}px`);
  };

  return (
    <div
      ref={ref}
      className={`spotlight-card ${className}`}
      onMouseMove={handleMove}
      onClick={onClick}
      {...props}
    >
      {children}
    </div>
  );
}

export function RippleButton({ className = '', children, onClick, ...props }) {
  const handleClick = (e) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const ripple = document.createElement('span');
    const size = Math.max(rect.width, rect.height) * 1.6;
    ripple.className = 'btn-ripple';
    ripple.style.width = `${size}px`;
    ripple.style.height = `${size}px`;
    ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
    ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
    btn.appendChild(ripple);
    setTimeout(() => ripple.remove(), 650);
    if (onClick) onClick(e);
  };

  return (
    <button className={`ripple-btn ${className}`} onClick={handleClick} {...props}>
      {children}
    </button>
  );
}

export function CountUp({ value, duration = 700, decimals = 0, suffix = '' }) {
  const target = Number(value);
  const isNumeric = Number.isFinite(target);
  const [display, setDisplay] = useState(isNumeric ? 0 : value);

  useEffect(() => {
    if (!isNumeric) {
      setDisplay(value);
      return;
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || duration <= 0) {
      setDisplay(target);
      return;
    }
    let start = null;
    let raf;
    const step = (ts) => {
      if (start === null) start = ts;
      const p = Math.min(1, (ts - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(target * eased);
      if (p < 1) raf = requestAnimationFrame(step);
      else setDisplay(target);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, isNumeric, duration, value]);

  if (!isNumeric) return <>{value ?? '—'}</>;
  const formatted = decimals > 0
    ? display.toLocaleString(undefined, { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
    : Math.round(display).toLocaleString();
  return (
    <>
      {formatted}
      {suffix}
    </>
  );
}

export function GaugeRing({ value = 0, max = 100, size = 148, stroke = 12, tone = 'aqua', label, sublabel }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = max > 0 ? Math.max(0, Math.min(1, value / max)) : 0;
  const offset = c * (1 - pct);

  return (
    <div className={`gauge-ring tone-${tone}`} style={{ width: size, height: size }}>
      <svg viewBox={`0 0 ${size} ${size}`} width={size} height={size}>
        <defs>
          <linearGradient id={`gauge-grad-${tone}`} x1="0%" y1="0%" x2="100%" y2="100%">
            {tone === 'danger' ? (
              <>
                <stop offset="0%" stopColor="#fb7185" />
                <stop offset="100%" stopColor="#f59e0b" />
              </>
            ) : tone === 'warn' ? (
              <>
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#38bdf8" />
              </>
            ) : (
              <>
                <stop offset="0%" stopColor="#22d3ee" />
                <stop offset="100%" stopColor="#10b981" />
              </>
            )}
          </linearGradient>
        </defs>
        <circle className="gauge-track" cx={size / 2} cy={size / 2} r={r} strokeWidth={stroke} />
        <circle
          className="gauge-progress"
          cx={size / 2}
          cy={size / 2}
          r={r}
          strokeWidth={stroke}
          stroke={`url(#gauge-grad-${tone})`}
          strokeDasharray={c}
          strokeDashoffset={offset}
        />
      </svg>
      <div className="gauge-center">
        <b>{label}</b>
        {sublabel && <span>{sublabel}</span>}
      </div>
    </div>
  );
}

export function DashboardSkeleton() {
  return (
    <div className="skeleton-wrap" aria-busy="true" aria-label="Loading dashboard">
      <div className="skeleton sk-hero" />
      <div className="metricgrid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="skeleton sk-metric" />
        ))}
      </div>
      <div className="contentgrid">
        <div className="skeleton sk-panel" />
        <div className="skeleton sk-panel" />
      </div>
      <div className="skeleton sk-trend" />
    </div>
  );
}
