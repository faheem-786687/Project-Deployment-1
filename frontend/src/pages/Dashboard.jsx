import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  Droplets,
  Radio,
  AlertTriangle,
  RefreshCw,
  ShieldCheck,
  Waves,
  MapPin,
  ArrowUpRight,
  BarChart3,
  TrendingUp,
  ChevronRight,
  AlertCircle,
} from 'lucide-react';
import api, { errorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import {
  PageHead,
  Empty,
  Notice,
  SpotlightCard,
  RippleButton,
  CountUp,
  GaugeRing,
  DashboardSkeleton,
} from '../components/Ui';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [chartType, setChartType] = useState('bar');
  const [hoveredIdx, setHoveredIdx] = useState(null);
  const toast = useToast();

  const load = async (notify = false) => {
    setBusy(true);
    try {
      const res = await api.get('/dashboard/summary');
      setData(res.data);
      setError('');
      if (notify) toast?.success('Dashboard synced with latest telemetry.');
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    load(false);
  }, []);

  const summary = data?.summary || {};
  const recent = data?.recent || [];
  const trend = data?.trend || [];

  const openAlerts = Number(summary.openAlerts || 0);
  const highAlerts = Number(summary.highAlerts || 0);
  const otherAlerts = Math.max(0, openAlerts - highAlerts);
  const totalDevices = Number(summary.devices || 0);
  const activeDevices = Number(summary.activeDevices || 0);
  const deviceHealthPct = totalDevices > 0 ? Math.round((activeDevices / totalDevices) * 100) : 0;

  const maxFlow = useMemo(() => {
    if (!recent.length) return 1;
    return Math.max(...recent.map((r) => Number(r.flow_rate || 0)), 1);
  }, [recent]);

  const maxTrend = useMemo(() => Math.max(...trend.map((t) => Number(t.litres || 0)), 1), [trend]);

  const areaGeometry = useMemo(() => {
    if (!trend.length) return null;
    const w = 640;
    const h = 155;
    const padX = 24;
    const padY = 18;
    const innerW = w - padX * 2;
    const innerH = h - padY * 2;
    const pts = trend.map((t, i) => {
      const x = trend.length === 1 ? w / 2 : padX + (i / (trend.length - 1)) * innerW;
      const y = h - padY - (Number(t.litres || 0) / maxTrend) * innerH;
      return { x, y, ...t };
    });
    const linePath = pts
      .map((p, i) => {
        if (i === 0) return `M ${p.x} ${p.y}`;
        const prev = pts[i - 1];
        const cx = (prev.x + p.x) / 2;
        return `C ${cx} ${prev.y}, ${cx} ${p.y}, ${p.x} ${p.y}`;
      })
      .join(' ');
    const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${h - 4} L ${pts[0].x} ${h - 4} Z`;
    return { pts, linePath, areaPath, w, h };
  }, [trend, maxTrend]);

  const activePoint = hoveredIdx !== null ? trend[hoveredIdx] : trend[trend.length - 1];
  const gaugeTone = highAlerts > 0 ? 'danger' : openAlerts > 0 ? 'warn' : 'aqua';
  const gaugeValue = openAlerts > 0 ? highAlerts : 100;
  const gaugeMax = openAlerts > 0 ? openAlerts : 100;
  const dropColor = highAlerts > 0 ? '#fb7185' : '#67e8f9';
  const dropSecondary = highAlerts > 0 ? '#fda4af' : '#5eead4';

  return (
    <>
      <PageHead
        kicker="AQUAGUARD / COMMAND CENTER"
        badge={error && !data ? 'OFFLINE' : 'LIVE'}
        title="Water system overview"
        description="Executive snapshot of flow rates, line pressure, and threshold-based leak detection across your connected sites."
        action={
          <RippleButton className="secondary" onClick={() => load(true)} disabled={busy}>
            <RefreshCw size={15} className={busy ? 'spin' : ''} />
            {busy ? 'Syncing…' : 'Refresh data'}
          </RippleButton>
        }
      />

      {error && data && <Notice error={error} />}

      {!data ? (
        error ? (
          <SpotlightCard className="panel error-state-card">
            <div className="error-state-icon">
              <AlertCircle size={26} />
            </div>
            <h3>Unable to load overview data</h3>
            <p>{error}</p>
            <div className="error-state-actions">
              <RippleButton className="primary" onClick={() => load(true)} disabled={busy}>
                <RefreshCw size={15} className={busy ? 'spin' : ''} />
                Retry connection
              </RippleButton>
              <Link to="/sites" className="secondary">
                Open sites
              </Link>
            </div>
          </SpotlightCard>
        ) : (
          <DashboardSkeleton />
        )
      ) : (
        <>
          {/* Professional Hero Banner with Animated Water Leakage Diorama */}
          <div className="water-hero">
            <div className="water-hero-grid" aria-hidden="true" />
            <div className="water-hero-copy">
              <div className={`hero-kicker ${highAlerts > 0 ? 'kicker-alert' : ''}`}>
                <span
                  className="pulse-dot"
                  style={{
                    background: highAlerts > 0 ? '#fb7185' : '#22d3ee',
                    boxShadow: `0 0 0 4px ${
                      highAlerts > 0 ? 'rgba(244,63,94,0.24)' : 'rgba(34,211,238,0.22)'
                    }`,
                  }}
                />
                {highAlerts > 0
                  ? `${highAlerts} HIGH-PRIORITY LEAK ALERT${highAlerts > 1 ? 'S' : ''}`
                  : 'CONTINUOUS PIPELINE PROTECTION'}
              </div>
              <h2>
                Every drop <em>accounted for.</em>
              </h2>
              <p>
                Real-time visibility into your water distribution network. AquaGuard watches
                flow rates and pressure baselines continuously to catch anomalies before they
                become costly leaks.
              </p>
              <div className="hero-actions">
                <Link to="/alerts" className="primary">
                  <AlertTriangle size={15} />
                  {openAlerts > 0
                    ? `Inspect ${openAlerts} alert${openAlerts > 1 ? 's' : ''}`
                    : 'Leak alerts center'}
                  <ChevronRight size={15} className="arrow-move" />
                </Link>
                <Link to="/readings" className="hero-btn-glass">
                  <BarChart3 size={15} />
                  Usage analytics
                </Link>
              </div>
              <div className="hero-meta">
                <span>
                  <ShieldCheck size={15} /> Verified database telemetry
                </span>
                <span>
                  <Waves size={15} /> Automated threshold watch
                </span>
              </div>
            </div>

            {/* Executive Water Tank, Manifold & Leak-Detection Diorama */}
            <div className="hero-schematic" aria-hidden="true">
              <svg className="schematic-svg diorama-svg" viewBox="0 0 480 250" fill="none">
                <defs>
                  <linearGradient id="tankShell" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="rgba(165,243,252,0.22)" />
                    <stop offset="30%" stopColor="rgba(255,255,255,0.12)" />
                    <stop offset="100%" stopColor="rgba(8,51,68,0.5)" />
                  </linearGradient>
                  <linearGradient id="tankWater" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(103,232,249,0.72)" />
                    <stop offset="55%" stopColor="rgba(14,165,233,0.68)" />
                    <stop offset="100%" stopColor="rgba(13,148,136,0.82)" />
                  </linearGradient>
                  <linearGradient id="pipeMetal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="rgba(186,230,253,0.34)" />
                    <stop offset="50%" stopColor="rgba(14,116,144,0.45)" />
                    <stop offset="100%" stopColor="rgba(6,40,56,0.8)" />
                  </linearGradient>
                  <linearGradient id="flowPulse" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#0ea5e9" stopOpacity="0.2" />
                    <stop offset="50%" stopColor="#67e8f9" stopOpacity="0.95" />
                    <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0.25" />
                  </linearGradient>
                  <radialGradient id="poolGrad" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor={dropColor} stopOpacity="0.48" />
                    <stop offset="100%" stopColor={dropColor} stopOpacity="0" />
                  </radialGradient>
                  <clipPath id="tankClip">
                    <rect x="34" y="42" width="90" height="148" rx="16" />
                  </clipPath>
                  <filter id="softGlow">
                    <feGaussianBlur stdDeviation="2.8" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Base shadow platform */}
                <ellipse cx="240" cy="222" rx="206" ry="12" fill="rgba(2,14,24,0.45)" />

                {/* Pressurized Glass Storage Tank */}
                <g>
                  <rect
                    x="34"
                    y="42"
                    width="90"
                    height="148"
                    rx="16"
                    fill="url(#tankShell)"
                    stroke="rgba(165,243,252,0.42)"
                    strokeWidth="1.6"
                  />
                  {/* Liquid fill inside tank */}
                  <g clipPath="url(#tankClip)">
                    <g className="tank-wave-group">
                      <path
                        d="M 10 100 Q 45 86 80 100 T 150 100 T 220 100 L 220 200 L 10 200 Z"
                        fill="url(#tankWater)"
                      />
                      <path
                        d="M 10 104 Q 45 116 80 104 T 150 104 T 220 104 L 220 200 L 10 200 Z"
                        fill="rgba(103,232,249,0.28)"
                      />
                    </g>
                    {/* Rising tank micro-bubbles */}
                    <circle cx="56" cy="176" r="3" fill="rgba(255,255,255,0.6)" className="tank-bubble b1" />
                    <circle cx="82" cy="182" r="2.4" fill="rgba(255,255,255,0.52)" className="tank-bubble b2" />
                    <circle cx="102" cy="174" r="3.4" fill="rgba(255,255,255,0.45)" className="tank-bubble b3" />
                  </g>
                  {/* Tank cap & glass specular highlight */}
                  <rect x="64" y="32" width="30" height="12" rx="4" fill="rgba(34,211,238,0.25)" stroke="rgba(165,243,252,0.5)" strokeWidth="1.2" />
                  <line x1="47" y1="56" x2="47" y2="174" stroke="rgba(255,255,255,0.28)" strokeWidth="3" strokeLinecap="round" />
                  {/* Tank level ticks */}
                  {[78, 108, 138, 168].map((y) => (
                    <line key={y} x1="112" y1={y} x2="120" y2={y} stroke="rgba(165,243,252,0.45)" strokeWidth="1.2" />
                  ))}
                  {/* Tank stand feet */}
                  <rect x="44" y="190" width="10" height="28" rx="3" fill="rgba(12,74,110,0.6)" stroke="rgba(165,243,252,0.22)" />
                  <rect x="104" y="190" width="10" height="28" rx="3" fill="rgba(12,74,110,0.6)" stroke="rgba(165,243,252,0.22)" />
                </g>

                {/* Main Supply Pipe Manifold */}
                <g>
                  <path
                    d="M 124 146 L 235 146 Q 258 146 270 124 L 290 92 Q 302 74 328 74 L 448 74"
                    stroke="url(#pipeMetal)"
                    strokeWidth="20"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <path
                    d="M 124 146 L 235 146 Q 258 146 270 124 L 290 92 Q 302 74 328 74 L 448 74"
                    stroke="rgba(165,243,252,0.34)"
                    strokeWidth="1.4"
                    strokeLinecap="round"
                  />
                  {/* Moving pressurized water stream */}
                  <path
                    d="M 124 146 L 235 146 Q 258 146 270 124 L 290 92 Q 302 74 328 74 L 448 74"
                    stroke="url(#flowPulse)"
                    strokeWidth="5"
                    strokeLinecap="round"
                    className="pipe-dash-flow"
                    filter="url(#softGlow)"
                  />

                  {/* Lower auxiliary bypass pipe */}
                  <path
                    d="M 124 146 L 265 146 Q 290 146 312 162 L 336 180 Q 354 192 380 192 L 448 192"
                    stroke="url(#pipeMetal)"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                  <path
                    d="M 124 146 L 265 146 Q 290 146 312 162 L 336 180 Q 354 192 380 192 L 448 192"
                    stroke="#5eead4"
                    strokeWidth="2.8"
                    strokeOpacity="0.7"
                    strokeLinecap="round"
                    className="pipe-dash-flow"
                  />

                  {/* Flanged Pipe Joints */}
                  <rect x="190" y="132" width="12" height="28" rx="4" fill="rgba(14,165,233,0.32)" stroke="rgba(186,230,253,0.65)" strokeWidth="1.2" />
                  <rect x="358" y="60" width="12" height="28" rx="4" fill={highAlerts > 0 ? 'rgba(244,63,94,0.35)' : 'rgba(20,184,166,0.36)'} stroke={dropColor} strokeWidth="1.4" />
                  {/* Valve wheel above leak joint */}
                  <line x1="364" y1="60" x2="364" y2="44" stroke="rgba(186,230,253,0.7)" strokeWidth="2.4" />
                  <line x1="348" y1="44" x2="380" y2="44" stroke={dropColor} strokeWidth="4" strokeLinecap="round" />
                </g>

                {/* Precision Pressure Gauge */}
                <g transform="translate(196, 94)">
                  <line x1="0" y1="22" x2="0" y2="38" stroke="rgba(186,230,253,0.55)" strokeWidth="4" />
                  <circle cx="0" cy="0" r="24" fill="rgba(4,22,36,0.9)" stroke="rgba(103,232,249,0.65)" strokeWidth="2" />
                  <path d="M -15 8 A 17 17 0 1 1 15 8" stroke="rgba(148,226,238,0.28)" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <path d="M -15 8 A 17 17 0 0 1 8 -14" stroke="#22d3ee" strokeWidth="3" strokeLinecap="round" fill="none" />
                  <path d="M 8 -14 A 17 17 0 0 1 15 8" stroke={highAlerts > 0 ? '#fb7185' : '#10b981'} strokeWidth="3" strokeLinecap="round" fill="none" />
                  <line x1="0" y1="0" x2="0" y2="-14" stroke="#fff" strokeWidth="2" strokeLinecap="round" className="gauge-needle-anim" />
                  <circle cx="0" cy="0" r="3" fill={dropColor} />
                </g>

                {/* Smooth Animated Water Leakage Droplets & Rippling Puddle */}
                <g transform="translate(364, 88)">
                  <ellipse cx="0" cy="2" rx="6" ry="3" fill={dropColor} opacity="0.7" className="sc-bead-swell" />
                  <path
                    d="M0,0 C3.6,6.8 5.2,9.8 5.2,12.4 A5.2,5.2 0 1,1 -5.2,12.4 C-5.2,9.8 -3.6,6.8 0,0 Z"
                    fill={dropColor}
                    className="diorama-drop"
                    filter="url(#softGlow)"
                  />
                  <path
                    d="M0,0 C2.8,5.5 4.2,8 4.2,10.2 A4.2,4.2 0 1,1 -4.2,10.2 C-4.2,8 -2.8,5.5 0,0 Z"
                    fill={dropSecondary}
                    className="diorama-drop d2"
                  />
                  <path
                    d="M0,0 C2.5,5 3.6,7 3.6,9 A3.6,3.6 0 1,1 -3.6,9 C-3.6,7 -2.5,5 0,0 Z"
                    fill={dropColor}
                    className="diorama-drop d3"
                  />
                </g>

                {/* Rippling Puddle on Floor Below Leak */}
                <g transform="translate(364, 212)">
                  <ellipse cx="0" cy="0" rx="44" ry="9" fill="url(#poolGrad)" />
                  <ellipse cx="0" cy="0" rx="14" ry="3.2" stroke={dropColor} strokeWidth="1.5" fill="none" className="diorama-ripple" />
                  <ellipse cx="0" cy="0" rx="14" ry="3.2" stroke={dropSecondary} strokeWidth="1.1" fill="none" className="diorama-ripple r2" />
                </g>

                {/* Sensor Signal Node Pulses */}
                {[
                  { x: 235, y: 146, c: '#22d3ee' },
                  { x: 364, y: 74, c: dropColor },
                ].map((n, i) => (
                  <g key={i}>
                    <circle
                      cx={n.x}
                      cy={n.y}
                      r="11"
                      stroke={n.c}
                      strokeWidth="1.4"
                      fill="none"
                      className="node-pulse-ring"
                      style={{ animationDelay: `${i * 0.65}s` }}
                    />
                  </g>
                ))}
              </svg>

              <div className={`schematic-badge ${highAlerts > 0 ? 'alert-active' : ''}`}>
                <span
                  className="pulse-dot"
                  style={{
                    width: 6,
                    height: 6,
                    background: highAlerts > 0 ? '#fb7185' : '#10b981',
                  }}
                />
                <span>{highAlerts > 0 ? 'LEAK WATCH ACTIVE' : 'FLOW NORMAL'}</span>
                <b>
                  {activeDevices}/{totalDevices}
                </b>
              </div>
            </div>
          </div>

          {/* KPI Bento Grid */}
          <div className="section-label">
            <span>NETWORK SNAPSHOT</span>
            <small>Live metrics queried from your AquaGuard database</small>
          </div>
          <div className="metricgrid">
            <Link to="/sites" className="metric-link">
              <SpotlightCard className="metric">
                <div className="metric-top">
                  <div className="metricicon blue">
                    <MapPin size={20} />
                  </div>
                  <ArrowUpRight size={17} className="metric-arrow" />
                </div>
                <div className="metriclabel">Monitoring sites</div>
                <div className="metricvalue">
                  <CountUp value={summary.sites ?? 0} />
                </div>
                <div className="metricsub">
                  <span>Registered locations</span>
                </div>
                <div className="metric-bar blue">
                  <span style={{ width: summary.sites > 0 ? '100%' : '8%' }} />
                </div>
              </SpotlightCard>
            </Link>

            <Link to="/devices" className="metric-link">
              <SpotlightCard className="metric">
                <div className="metric-top">
                  <div className="metricicon green">
                    <Radio size={20} />
                  </div>
                  <ArrowUpRight size={17} className="metric-arrow" />
                </div>
                <div className="metriclabel">Active sensors</div>
                <div className="metricvalue">
                  <CountUp value={activeDevices} />{' '}
                  <span style={{ fontSize: 16, opacity: 0.55 }}>/ {totalDevices}</span>
                </div>
                <div className="metricsub">
                  <span>Operational devices</span>
                  <span className="mono">{deviceHealthPct}%</span>
                </div>
                <div className="metric-bar green">
                  <span
                    style={{ width: `${Math.max(deviceHealthPct, totalDevices > 0 ? 6 : 0)}%` }}
                  />
                </div>
              </SpotlightCard>
            </Link>

            <Link to="/alerts" className="metric-link">
              <SpotlightCard className="metric">
                <div className="metric-top">
                  <div className="metricicon orange">
                    <AlertTriangle size={20} />
                  </div>
                  <ArrowUpRight size={17} className="metric-arrow" />
                </div>
                <div className="metriclabel">Open leak alerts</div>
                <div className="metricvalue">
                  <CountUp value={openAlerts} />
                </div>
                <div className="metricsub">
                  <span>{highAlerts} high-priority</span>
                </div>
                <div className="metric-bar orange">
                  <span
                    style={{
                      width: `${openAlerts ? Math.min(100, (highAlerts / openAlerts) * 100 || 20) : 0}%`,
                    }}
                  />
                </div>
              </SpotlightCard>
            </Link>

            <Link to="/readings" className="metric-link">
              <SpotlightCard className="metric">
                <div className="metric-top">
                  <div className="metricicon violet">
                    <Droplets size={20} />
                  </div>
                  <ArrowUpRight size={17} className="metric-arrow" />
                </div>
                <div className="metriclabel">Water measured today</div>
                <div className="metricvalue">
                  <CountUp value={Number(summary.todayLitres || 0)} suffix=" L" />
                </div>
                <div className="metricsub">
                  <span>Based on received readings</span>
                </div>
                <div className="metric-bar violet">
                  <span style={{ width: Number(summary.todayLitres || 0) > 0 ? '82%' : '6%' }} />
                </div>
              </SpotlightCard>
            </Link>
          </div>

          {/* Main Content Grid */}
          <div className="contentgrid">
            <SpotlightCard className="panel">
              <div className="panelhead">
                <div>
                  <span className="panel-kicker">SENSOR FEED</span>
                  <h3>Latest water readings</h3>
                  <p>Flow rate and line pressure reported by registered sensors</p>
                </div>
                <span className="livepill">
                  <i /> DATABASE LIVE
                </span>
              </div>
              {recent.length ? (
                <>
                  <div className="tablewrap">
                    <table>
                      <thead>
                        <tr>
                          <th>Sensor / location</th>
                          <th>Flow rate</th>
                          <th>Pressure</th>
                          <th>Recorded</th>
                        </tr>
                      </thead>
                      <tbody>
                        {recent.map((r) => {
                          const pct = Math.min(
                            100,
                            Math.max(6, (Number(r.flow_rate || 0) / maxFlow) * 100)
                          );
                          return (
                            <tr key={r.id}>
                              <td>
                                <b>{r.device_name}</b>
                                <small>{r.site_name}</small>
                              </td>
                              <td>
                                <div className="reading-cell">
                                  <span className="reading-value">
                                    {r.flow_rate}
                                    <small>L/min</small>
                                  </span>
                                  <div className="flow-mini-bar">
                                    <span style={{ width: `${pct}%` }} />
                                  </div>
                                </div>
                              </td>
                              <td>
                                <span className="mono">{r.pressure ?? '—'}</span> bar
                              </td>
                              <td style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                                {new Date(r.recorded_at).toLocaleString()}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                  <Link to="/readings" className="panel-footer-link">
                    View full telemetry history <ChevronRight size={15} />
                  </Link>
                </>
              ) : (
                <Empty
                  icon={Radio}
                  title="No sensor readings yet"
                  detail="Connect a water-flow or pressure sensor and send its telemetry to AquaGuard. Live readings will appear here."
                  action={
                    <Link to="/devices" className="secondary small">
                      Manage sensors
                    </Link>
                  }
                />
              )}
            </SpotlightCard>

            {/* Leak Watch Gauge Panel */}
            <SpotlightCard className="panel leak-panel">
              <div className="panelhead">
                <div>
                  <span className="panel-kicker">LEAK WATCH</span>
                  <h3>Detection status</h3>
                  <p>Real-time summary of open incidents</p>
                </div>
                <div className="metricicon blue" style={{ width: 38, height: 38 }}>
                  <Activity size={18} />
                </div>
              </div>

              <div className="gauge-wrap">
                <GaugeRing
                  value={gaugeValue}
                  max={gaugeMax}
                  tone={gaugeTone}
                  label={String(openAlerts).padStart(2, '0')}
                  sublabel={openAlerts === 0 ? 'All clear' : 'Open alerts'}
                />
              </div>

              <div className="leak-legend">
                <div className="leak-legend-item">
                  <span>
                    <i className="dot-red" /> High priority
                  </span>
                  <b>{highAlerts}</b>
                </div>
                <div className="leak-legend-item">
                  <span>
                    <i className="dot-aqua" /> Other open
                  </span>
                  <b>{otherAlerts}</b>
                </div>
                <div className="leak-legend-item">
                  <span>
                    <i className="dot-emerald" /> Active sensors
                  </span>
                  <b>
                    {activeDevices} / {totalDevices}
                  </b>
                </div>
              </div>

              <div className="leak-note" style={{ marginTop: 14 }}>
                <ShieldCheck size={16} />
                <span>
                  Only real alerts stored in your database are displayed. No simulated leak events
                  are added.
                </span>
              </div>
            </SpotlightCard>
          </div>

          {/* Interactive Consumption Trend Chart */}
          <SpotlightCard className="panel">
            <div className="panelhead">
              <div>
                <span className="panel-kicker">RESOURCE USAGE</span>
                <h3>Daily water consumption</h3>
                <p>Calculated from cumulative meter readings across the last seven days</p>
              </div>
              <div className="chart-controls">
                {trend.length > 0 && (
                  <div className="segmented" role="tablist" aria-label="Chart view">
                    <button
                      type="button"
                      className={`seg-btn ${chartType === 'bar' ? 'active' : ''}`}
                      onClick={() => setChartType('bar')}
                    >
                      <BarChart3 size={14} /> Bars
                    </button>
                    <button
                      type="button"
                      className={`seg-btn ${chartType === 'area' ? 'active' : ''}`}
                      onClick={() => setChartType('area')}
                    >
                      <TrendingUp size={14} /> Curve
                    </button>
                  </div>
                )}
                <span className="trend-unit">
                  <Droplets size={13} /> Litres
                </span>
              </div>
            </div>

            {trend.length ? (
              chartType === 'bar' ? (
                <div className="trendbars-modern">
                  {trend.map((x, idx) => {
                    const pct = Math.max(8, Math.min(100, (Number(x.litres) / maxTrend) * 100));
                    const d = new Date(x.day);
                    return (
                      <div
                        className={`trendcol-modern ${hoveredIdx === idx ? 'active' : ''}`}
                        key={x.day}
                        onMouseEnter={() => setHoveredIdx(idx)}
                        onMouseLeave={() => setHoveredIdx(null)}
                      >
                        <div className="trend-bar-track">
                          <div
                            className="trend-bar-fill"
                            style={{ height: `${pct}%`, animationDelay: `${idx * 0.06}s` }}
                          >
                            <div className="trend-tooltip">
                              <b>{Number(x.litres).toLocaleString()} L</b>
                              <span>
                                {d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                              </span>
                            </div>
                          </div>
                        </div>
                        <span className="trend-day">
                          {d.toLocaleDateString(undefined, { weekday: 'short' })}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="area-chart-wrap">
                  {activePoint && (
                    <div className="area-hover-banner">
                      <span>
                        {new Date(activePoint.day).toLocaleDateString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </span>
                      <b>{Number(activePoint.litres).toLocaleString()} L</b>
                    </div>
                  )}
                  {areaGeometry && (
                    <svg
                      className="area-chart-svg"
                      viewBox={`0 0 ${areaGeometry.w} ${areaGeometry.h}`}
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient id="areaFillGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
                        </linearGradient>
                        <linearGradient id="areaStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#38bdf8" />
                          <stop offset="50%" stopColor="#22d3ee" />
                          <stop offset="100%" stopColor="#10b981" />
                        </linearGradient>
                      </defs>
                      <path d={areaGeometry.areaPath} fill="url(#areaFillGrad)" />
                      <path d={areaGeometry.linePath} className="area-line-path" />
                      {areaGeometry.pts.map((p, idx) => (
                        <circle
                          key={p.day}
                          cx={p.x}
                          cy={p.y}
                          r={hoveredIdx === idx ? 7 : 5}
                          className={`area-dot ${hoveredIdx === idx ? 'active' : ''}`}
                          onMouseEnter={() => setHoveredIdx(idx)}
                          onMouseLeave={() => setHoveredIdx(null)}
                        />
                      ))}
                    </svg>
                  )}
                  <div className="area-labels">
                    {trend.map((x) => (
                      <span key={x.day}>
                        {new Date(x.day).toLocaleDateString(undefined, { weekday: 'short' })}
                      </span>
                    ))}
                  </div>
                </div>
              )
            ) : (
              <Empty
                icon={BarChart3}
                title="Usage history will appear here"
                detail="Daily consumption trends are calculated automatically after meter readings arrive across multiple timestamps."
              />
            )}
          </SpotlightCard>
        </>
      )}
    </>
  );
}
