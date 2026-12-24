/**
 * AquaGuard Global Water Spill & Splash Click Engine
 * Spawns smooth GPU-accelerated concentric water ripples and arcing droplets
 * in a fixed overlay layer so water can naturally spill beyond button bounds.
 */

const INTERACTIVE_SELECTOR = [
  '.primary',
  '.secondary',
  '.btn-danger',
  '.btn-ghost',
  '.ripple-btn',
  '.seg-btn',
  '.hero-btn-glass',
  '.auth-tab',
  '.theme-toggle',
  '.cmd-trigger',
  '.navlink',
].join(',');

let layerEl = null;

function getLayer() {
  if (layerEl && document.body.contains(layerEl)) return layerEl;
  layerEl = document.createElement('div');
  layerEl.className = 'water-spill-layer';
  layerEl.setAttribute('aria-hidden', 'true');
  document.body.appendChild(layerEl);
  return layerEl;
}

export function triggerWaterSpill(x, y, options = {}) {
  if (typeof window === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const {
    variant = 'aqua', // 'aqua' | 'danger' | 'soft'
    dropletCount = 12,
    spillRect = null,
  } = options;

  const layer = getLayer();
  const burst = document.createElement('div');
  burst.className = `water-burst variant-${variant}`;
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;

  // 2 concentric water ripple rings
  for (let r = 0; r < 2; r++) {
    const ring = document.createElement('span');
    ring.className = `spill-ring ring-${r + 1}`;
    burst.appendChild(ring);
  }

  // Soft glossy water splash halo
  const splash = document.createElement('span');
  splash.className = 'spill-halo';
  burst.appendChild(splash);

  // Arcing water droplets that shoot out and fall smoothly with gravity
  for (let i = 0; i < dropletCount; i++) {
    const drop = document.createElement('span');
    drop.className = 'spill-droplet';

    const spreadAngle = (Math.PI * 2 * i) / dropletCount + (Math.random() - 0.5) * 0.48;
    const speed = 34 + Math.random() * 58;
    const dx = Math.cos(spreadAngle) * speed;
    const dyPeak = Math.sin(spreadAngle) * speed - (16 + Math.random() * 24);
    const dyFall = dyPeak + 42 + Math.random() * 44;
    const size = 4 + Math.random() * 6.5;
    const duration = 640 + Math.random() * 340;
    const delay = Math.random() * 55;
    const rotation = (Math.atan2(dyPeak, dx) * 180) / Math.PI + 90;

    drop.style.width = `${size}px`;
    drop.style.height = `${size * 1.38}px`;
    drop.style.marginLeft = `${-size / 2}px`;
    drop.style.marginTop = `${-size * 0.69}px`;

    burst.appendChild(drop);

    drop.animate(
      [
        {
          transform: `translate3d(0, 0, 0) rotate(${rotation}deg) scale(0.35)`,
          opacity: 0,
        },
        {
          transform: `translate3d(${dx * 0.55}px, ${dyPeak}px, 0) rotate(${rotation}deg) scale(1.05)`,
          opacity: 0.95,
          offset: 0.34,
        },
        {
          transform: `translate3d(${dx}px, ${dyPeak + (dyFall - dyPeak) * 0.35}px, 0) rotate(${rotation + 24}deg) scale(0.92)`,
          opacity: 0.8,
          offset: 0.64,
        },
        {
          transform: `translate3d(${dx * 1.12}px, ${dyFall}px, 0) rotate(${rotation + 45}deg) scale(0.28)`,
          opacity: 0,
        },
      ],
      {
        duration,
        delay,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'forwards',
      }
    );
  }

  layer.appendChild(burst);

  // Subtle falling water drips spilling off the bottom edge of primary/danger buttons
  if (spillRect && variant !== 'soft') {
    const dripCount = 3;
    for (let d = 0; d < dripCount; d++) {
      const drip = document.createElement('span');
      drip.className = `spill-edge-drip variant-${variant}`;
      const offsetRatio = 0.18 + Math.random() * 0.64;
      const dx = spillRect.left + spillRect.width * offsetRatio;
      const dy = spillRect.bottom - 2;
      const size = 5 + Math.random() * 4.5;
      drip.style.left = `${dx}px`;
      drip.style.top = `${dy}px`;
      drip.style.width = `${size}px`;
      drip.style.height = `${size * 1.55}px`;
      layer.appendChild(drip);

      const fallDist = 26 + Math.random() * 34;
      const duration = 680 + Math.random() * 320;
      const delay = 40 + d * 70;

      drip.animate(
        [
          { transform: 'translate3d(-50%, -4px, 0) scaleY(0.4) scaleX(1.3)', opacity: 0 },
          { transform: 'translate3d(-50%, 6px, 0) scaleY(1.18) scaleX(0.92)', opacity: 0.92, offset: 0.28 },
          { transform: `translate3d(-50%, ${fallDist}px, 0) scaleY(0.85) scaleX(0.65)`, opacity: 0 },
        ],
        {
          duration,
          delay,
          easing: 'cubic-bezier(0.45, 0, 0.75, 1)',
          fill: 'forwards',
        }
      );

      setTimeout(() => drip.remove(), duration + delay + 80);
    }
  }

  setTimeout(() => burst.remove(), 1150);
}

export function initWaterSpill() {
  if (typeof window === 'undefined') return () => {};

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const target = e.target?.closest?.(INTERACTIVE_SELECTOR);
    if (!target || target.disabled || target.getAttribute('aria-disabled') === 'true') return;

    const isDanger = target.classList.contains('btn-danger');
    const isPrimary = target.classList.contains('primary');
    const isSoft =
      target.classList.contains('navlink') ||
      target.classList.contains('seg-btn') ||
      target.classList.contains('theme-toggle') ||
      target.classList.contains('cmd-trigger');

    const rect = target.getBoundingClientRect();
    triggerWaterSpill(e.clientX, e.clientY, {
      variant: isDanger ? 'danger' : isSoft ? 'soft' : 'aqua',
      dropletCount: isPrimary || isDanger ? 14 : isSoft ? 8 : 11,
      spillRect: isPrimary || isDanger ? rect : null,
    });
  };

  document.addEventListener('pointerdown', handlePointerDown, { passive: true });
  return () => {
    document.removeEventListener('pointerdown', handlePointerDown);
  };
}
