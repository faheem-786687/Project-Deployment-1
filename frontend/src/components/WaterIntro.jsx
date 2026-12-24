import React, { useEffect, useState } from 'react';
import { Droplets } from 'lucide-react';

const BUBBLES = [
  { left: '10%', size: 8, delay: '0s', dur: '2.6s' },
  { left: '22%', size: 12, delay: '0.25s', dur: '3s' },
  { left: '34%', size: 6, delay: '0.1s', dur: '2.4s' },
  { left: '47%', size: 14, delay: '0.4s', dur: '3.2s' },
  { left: '61%', size: 9, delay: '0.15s', dur: '2.7s' },
  { left: '74%', size: 11, delay: '0.35s', dur: '2.9s' },
  { left: '86%', size: 7, delay: '0.05s', dur: '2.5s' },
  { left: '93%', size: 10, delay: '0.3s', dur: '2.8s' },
];

export default function WaterIntro({ onDone }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState('enter'); // 'enter' | 'exit'

  useEffect(() => {
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      onDone?.();
      return;
    }

    const totalMs = 1750;
    const start = performance.now();
    let raf;
    let exitTimer;
    let doneTimer;

    const tick = (now) => {
      const p = Math.min(1, (now - start) / totalMs);
      const eased = 1 - Math.pow(1 - p, 2.4);
      setProgress(Math.round(eased * 100));
      if (p < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        exitTimer = setTimeout(() => setPhase('exit'), 140);
        doneTimer = setTimeout(() => onDone?.(), 920);
      }
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [onDone]);

  const skip = () => {
    if (phase === 'exit') return;
    setPhase('exit');
    setTimeout(() => onDone?.(), 550);
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') skip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const statusText =
    progress < 36
      ? 'Initializing hydro network…'
      : progress < 78
      ? 'Calibrating flow & pressure telemetry…'
      : 'Welcome to AquaGuard';

  return (
    <div
      className={`water-intro ${phase === 'exit' ? 'is-exiting' : ''}`}
      onClick={skip}
      role="status"
      aria-live="polite"
      aria-label="Loading AquaGuard"
    >
      {/* Caustic Light Beams */}
      <div className="intro-caustics" aria-hidden="true">
        <span />
        <span />
        <span />
      </div>

      {/* Rising Water Level with Layered Flowing SVG Waves */}
      <div
        className="intro-water-fill"
        style={{ transform: `translate3d(0, ${100 - Math.min(108, progress * 1.08)}%, 0)` }}
        aria-hidden="true"
      >
        <svg className="intro-wave wave-back" viewBox="0 0 2880 120" preserveAspectRatio="none">
          <path d="M0,56 C240,112 480,0 720,56 C960,112 1200,0 1440,56 C1680,112 1920,0 2160,56 C2400,112 2640,0 2880,56 L2880,120 L0,120 Z" />
        </svg>
        <svg className="intro-wave wave-front" viewBox="0 0 2880 120" preserveAspectRatio="none">
          <path d="M0,60 C180,8 360,112 540,60 C720,8 900,112 1080,60 C1260,8 1350,86 1440,60 C1620,8 1800,112 1980,60 C2160,8 2340,112 2520,60 C2700,8 2790,86 2880,60 L2880,120 L0,120 Z" />
        </svg>
        <div className="intro-water-body" />
      </div>

      {/* Rising Bubbles */}
      <div className="intro-bubbles" aria-hidden="true">
        {BUBBLES.map((b, i) => (
          <span
            key={i}
            style={{
              left: b.left,
              width: b.size,
              height: b.size,
              animationDelay: b.delay,
              animationDuration: b.dur,
            }}
          />
        ))}
      </div>

      {/* Center Emblem & Brand Reveal */}
      <div className="intro-center">
        <div className="intro-drop-wrap">
          <span className="intro-sonar s1" aria-hidden="true" />
          <span className="intro-sonar s2" aria-hidden="true" />
          <span className="intro-sonar s3" aria-hidden="true" />
          <div className="intro-drop-orb">
            <div
              className="intro-orb-liquid"
              style={{ transform: `translateY(${100 - progress}%)` }}
              aria-hidden="true"
            />
            <Droplets size={44} className="intro-drop-icon" />
          </div>
        </div>

        <h1 className="intro-brand">
          Aqua<span>Guard</span>
        </h1>
        <p className="intro-tagline">SMART WATER INTELLIGENCE</p>

        <div className="intro-meter">
          <div className="intro-meter-track">
            <span className="intro-meter-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="intro-meter-meta">
            <span>{statusText}</span>
            <b className="mono">{progress}%</b>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="intro-skip"
        onClick={(e) => {
          e.stopPropagation();
          skip();
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
