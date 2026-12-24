import React from 'react';

/**
 * Full-dashboard ambient water infrastructure & gentle leakage scenery.
 * Purely visual & GPU-accelerated; keeps cards and text sharp and legible.
 */
export default function WaterScenery() {
  return (
    <div className="ambient-scenery" aria-hidden="true">
      {/* Ambient caustic glow orbs */}
      <div className="ambient-orb orb-1" />
      <div className="ambient-orb orb-2" />
      <div className="ambient-orb orb-3" />

      {/* Architectural glass pipeline & gentle leak-drip network */}
      <svg
        className="scenery-svg"
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
      >
        <defs>
          <linearGradient id="scPipeBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="rgba(165,243,252,0.22)" />
            <stop offset="45%" stopColor="rgba(34,211,238,0.08)" />
            <stop offset="100%" stopColor="rgba(6,78,99,0.24)" />
          </linearGradient>
          <linearGradient id="scPipeFlow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(34,211,238,0)" />
            <stop offset="50%" stopColor="rgba(103,232,249,0.75)" />
            <stop offset="100%" stopColor="rgba(20,184,166,0)" />
          </linearGradient>
          <radialGradient id="scPoolGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(34,211,238,0.34)" />
            <stop offset="100%" stopColor="rgba(34,211,238,0)" />
          </radialGradient>
        </defs>

        {/* Upper right supply pipe branch */}
        <g className="sc-pipe-group">
          <path
            d="M 880 120 L 1220 120 Q 1270 120 1270 170 L 1270 320"
            stroke="url(#scPipeBody)"
            strokeWidth="22"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 880 120 L 1220 120 Q 1270 120 1270 170 L 1270 320"
            stroke="rgba(103,232,249,0.22)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M 880 120 L 1220 120 Q 1270 120 1270 170 L 1270 320"
            stroke="url(#scPipeFlow)"
            strokeWidth="5"
            strokeLinecap="round"
            className="sc-flow-stream slow"
          />
          {/* Flange collar */}
          <rect x="1038" y="105" width="12" height="30" rx="4" fill="rgba(34,211,238,0.2)" stroke="rgba(165,243,252,0.35)" strokeWidth="1.2" />
          {/* Gentle micro-leak drop from upper flange */}
          <g transform="translate(1044, 136)">
            <ellipse cx="0" cy="0" rx="4" ry="2.2" fill="rgba(103,232,249,0.45)" className="sc-bead-swell" />
            <path d="M0,2 C2.8,7 4.2,9.2 4.2,11.5 A4.2,4.2 0 1,1 -4.2,11.5 C-4.2,9.2 -2.8,7 0,2 Z" fill="rgba(103,232,249,0.68)" className="sc-leak-drop" />
            <path d="M0,2 C2.2,6 3.2,7.8 3.2,9.5 A3.2,3.2 0 1,1 -3.2,9.5 C-3.2,7.8 -2.2,6 0,2 Z" fill="rgba(165,243,252,0.58)" className="sc-leak-drop d2" />
          </g>
          {/* Soft ripple puddle far below */}
          <g transform="translate(1044, 248)">
            <ellipse cx="0" cy="0" rx="34" ry="8" fill="url(#scPoolGlow)" />
            <ellipse cx="0" cy="0" rx="14" ry="3.5" stroke="rgba(103,232,249,0.45)" strokeWidth="1.2" fill="none" className="sc-puddle-ring" />
            <ellipse cx="0" cy="0" rx="14" ry="3.5" stroke="rgba(103,232,249,0.32)" strokeWidth="1" fill="none" className="sc-puddle-ring r2" />
          </g>
        </g>

        {/* Main lower horizontal distribution pipe across the dashboard */}
        <g className="sc-pipe-group">
          <path
            d="M -40 740 L 420 740 Q 475 740 505 700 L 545 648 Q 575 612 630 612 L 1090 612 Q 1140 612 1175 654 L 1220 706 Q 1255 742 1315 742 L 1480 742"
            stroke="url(#scPipeBody)"
            strokeWidth="26"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M -40 740 L 420 740 Q 475 740 505 700 L 545 648 Q 575 612 630 612 L 1090 612 Q 1140 612 1175 654 L 1220 706 Q 1255 742 1315 742 L 1480 742"
            stroke="rgba(165,243,252,0.22)"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M -40 740 L 420 740 Q 475 740 505 700 L 545 648 Q 575 612 630 612 L 1090 612 Q 1140 612 1175 654 L 1220 706 Q 1255 742 1315 742 L 1480 742"
            stroke="url(#scPipeFlow)"
            strokeWidth="6"
            strokeLinecap="round"
            className="sc-flow-stream"
          />
          <path
            d="M -40 740 L 420 740 Q 475 740 505 700 L 545 648 Q 575 612 630 612 L 1090 612 Q 1140 612 1175 654 L 1220 706 Q 1255 742 1315 742 L 1480 742"
            stroke="rgba(94,234,212,0.55)"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="sc-flow-stream fast"
          />

          {/* Pipe flange joints */}
          <rect x="255" y="722" width="14" height="36" rx="5" fill="rgba(34,211,238,0.18)" stroke="rgba(165,243,252,0.34)" strokeWidth="1.2" />
          <rect x="822" y="594" width="14" height="36" rx="5" fill="rgba(34,211,238,0.18)" stroke="rgba(165,243,252,0.34)" strokeWidth="1.2" />
          <rect x="1342" y="724" width="14" height="36" rx="5" fill="rgba(34,211,238,0.18)" stroke="rgba(165,243,252,0.34)" strokeWidth="1.2" />

          {/* Lower valve leak drip & puddle ripple */}
          <g transform="translate(829, 631)">
            <ellipse cx="0" cy="0" rx="5" ry="2.4" fill="rgba(103,232,249,0.5)" className="sc-bead-swell" />
            <path d="M0,2 C3.4,8 5,11 5,13.5 A5,5 0 1,1 -5,13.5 C-5,11 -3.4,8 0,2 Z" fill="rgba(103,232,249,0.72)" className="sc-leak-drop slow" />
            <path d="M0,2 C2.6,6.8 3.8,9 3.8,11 A3.8,3.8 0 1,1 -3.8,11 C-3.8,9 -2.6,6.8 0,2 Z" fill="rgba(94,234,212,0.62)" className="sc-leak-drop slow d2" />
          </g>
          <g transform="translate(829, 760)">
            <ellipse cx="0" cy="0" rx="48" ry="11" fill="url(#scPoolGlow)" />
            <ellipse cx="0" cy="0" rx="18" ry="4.5" stroke="rgba(103,232,249,0.5)" strokeWidth="1.4" fill="none" className="sc-puddle-ring" />
            <ellipse cx="0" cy="0" rx="18" ry="4.5" stroke="rgba(94,234,212,0.34)" strokeWidth="1" fill="none" className="sc-puddle-ring r2" />
          </g>

          {/* Left flange leak drip & puddle */}
          <g transform="translate(262, 759)">
            <ellipse cx="0" cy="0" rx="4" ry="2" fill="rgba(103,232,249,0.45)" className="sc-bead-swell d2" />
            <path d="M0,2 C3,7 4.2,9.4 4.2,11.6 A4.2,4.2 0 1,1 -4.2,11.6 C-4.2,9.4 -3,7 0,2 Z" fill="rgba(56,189,248,0.66)" className="sc-leak-drop d3" />
          </g>
          <g transform="translate(262, 855)">
            <ellipse cx="0" cy="0" rx="38" ry="8.5" fill="url(#scPoolGlow)" />
            <ellipse cx="0" cy="0" rx="14" ry="3.5" stroke="rgba(56,189,248,0.42)" strokeWidth="1.2" fill="none" className="sc-puddle-ring r3" />
          </g>

          {/* Sensor junction nodes */}
          {[
            { x: 420, y: 740 },
            { x: 630, y: 612 },
            { x: 1090, y: 612 },
          ].map((n, i) => (
            <g key={i}>
              <circle cx={n.x} cy={n.y} r="14" stroke="rgba(103,232,249,0.38)" strokeWidth="1.2" fill="none" className="node-pulse-ring" style={{ animationDelay: `${i * 0.7}s` }} />
              <circle cx={n.x} cy={n.y} r="5.5" fill="rgba(8,38,56,0.9)" stroke="rgba(103,232,249,0.7)" strokeWidth="1.8" />
            </g>
          ))}
        </g>

        {/* Subtle flowing bottom water waves across the whole viewport */}
        <path
          d="M0,845 Q180,822 360,845 T720,845 T1080,845 T1440,845 L1440,900 L0,900 Z"
          fill="rgba(34,211,238,0.06)"
          className="sc-bottom-wave"
        />
      </svg>

      {/* Soft rising micro-bubbles */}
      <div className="ambient-bubbles">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
