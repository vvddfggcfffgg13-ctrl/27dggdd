import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export type FireworksMode = 'off' | 'gentle' | 'countdown' | 'celebration' | 'interactive';

export interface FireworksHandle {
  launchAt: (x: number, y: number, mega?: boolean) => void;
  launchVolley: (count?: number, mega?: boolean) => void;
}

interface FireworksEngineProps {
  mode: FireworksMode;
  density?: 'balanced' | 'rich';
}

interface Spark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  drag: number;
  gravity: number;
  shimmer: boolean;
}

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: string;
  trail: { x: number; y: number }[];
  mega: boolean;
}

const PALETTES = [
  ['#fff8e6', '#ebd08a', '#cfa44c'],       // Champagne Gold
  ['#ffffff', '#d8e3f5', '#7ea4e3'],       // Soft Silver & Subtle Blue Glow
  ['#fff4d8', '#e5ebf7', '#d8b464'],       // Warm White & Silver Gold
  ['#f4f7fc', '#b9cdf2', '#e8c97d'],       // Midnight Aurora
];

export const FireworksEngine = forwardRef<FireworksHandle, FireworksEngineProps>(
  function FireworksEngine({ mode, density = 'rich' }, ref) {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);
    const modeRef = useRef<FireworksMode>(mode);
    const burstFnRef = useRef<(x?: number, y?: number, mega?: boolean) => void>(() => {});

    useEffect(() => {
      modeRef.current = mode;
    }, [mode]);

    useImperativeHandle(
      ref,
      () => ({
        launchAt: (x: number, y: number, mega = false) => {
          burstFnRef.current(x, y, mega);
        },
        launchVolley: (count = 3, mega = true) => {
          for (let i = 0; i < count; i++) {
            window.setTimeout(() => {
              burstFnRef.current(undefined, undefined, i === 0 && mega);
            }, i * 190);
          }
        },
      }),
      []
    );

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { alpha: true });
      if (!ctx) return;

      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      let rafId = 0;
      let width = window.innerWidth;
      let height = window.innerHeight;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);

      const sparks: Spark[] = [];
      const rockets: Rocket[] = [];

      const resize = () => {
        width = window.innerWidth;
        height = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = `${width}px`;
        canvas.style.height = `${height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };

      resize();
      window.addEventListener('resize', resize);

      const spawnBurst = (originX?: number, originY?: number, mega = false) => {
        if (prefersReducedMotion) return;
        const isMobile = width < 768;
        const densityMul = density === 'rich' ? 1 : 0.72;
        const x = originX ?? width * (0.15 + Math.random() * 0.7);
        const y = originY ?? height * (0.14 + Math.random() * 0.34);
        const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
        const count = Math.round(
          (mega ? (isMobile ? 54 : 88) : isMobile ? 32 : 52) * densityMul
        );

        // Outer luminous ring
        for (let i = 0; i < count; i++) {
          const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.14;
          const speed = (mega ? 3.1 : 2.1) + Math.random() * (mega ? 4.4 : 3.2);
          const maxLife = 60 + Math.random() * 44;
          sparks.push({
            x,
            y,
            prevX: x,
            prevY: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: maxLife,
            maxLife,
            size: Math.random() * 1.9 + 0.85,
            color: palette[Math.floor(Math.random() * palette.length)],
            drag: 0.968 - Math.random() * 0.012,
            gravity: 0.042 + Math.random() * 0.018,
            shimmer: Math.random() > 0.32,
          });
        }

        // Inner soft silver-gold bloom
        const inner = Math.round(count * 0.44);
        for (let i = 0; i < inner; i++) {
          const angle = Math.random() * Math.PI * 2;
          const speed = 0.6 + Math.random() * 2.0;
          const maxLife = 44 + Math.random() * 28;
          sparks.push({
            x,
            y,
            prevX: x,
            prevY: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: maxLife,
            maxLife,
            size: Math.random() * 1.35 + 0.65,
            color: '#fff8ea',
            drag: 0.955,
            gravity: 0.032,
            shimmer: true,
          });
        }

        // Cap spark pool to protect mobile battery & framerate
        const cap = isMobile ? 280 : 520;
        if (sparks.length > cap) {
          sparks.splice(0, sparks.length - cap);
        }
      };

      const launchRocket = (mega = false) => {
        if (prefersReducedMotion) return;
        const startX = width * (0.12 + Math.random() * 0.76);
        const targetY = height * (0.13 + Math.random() * 0.3);
        const palette = PALETTES[Math.floor(Math.random() * PALETTES.length)];
        rockets.push({
          x: startX,
          y: height + 10,
          vx: (Math.random() - 0.5) * 1.35,
          vy: -(8.4 + Math.random() * 2.6),
          targetY,
          color: palette[1],
          trail: [],
          mega,
        });
      };

      burstFnRef.current = spawnBurst;

      let lastLaunch = performance.now();
      let frame = 0;

      const render = (now: number) => {
        frame += 1;
        ctx.clearRect(0, 0, width, height);

        const activeMode = modeRef.current;
        if (!prefersReducedMotion && activeMode !== 'off') {
          const interval =
            activeMode === 'celebration'
              ? 880
              : activeMode === 'interactive'
              ? 1350
              : activeMode === 'countdown'
              ? 1850
              : 5400;

          if (now - lastLaunch > interval) {
            lastLaunch = now + (Math.random() - 0.5) * (interval * 0.3);
            if (activeMode === 'celebration') {
              launchRocket(true);
              if (Math.random() > 0.45) {
                window.setTimeout(() => launchRocket(false), 260);
              }
            } else if (activeMode === 'interactive') {
              launchRocket(Math.random() > 0.5);
            } else if (activeMode === 'countdown') {
              launchRocket(false);
            } else if (activeMode === 'gentle' && Math.random() > 0.5) {
              spawnBurst(
                width * (0.15 + Math.random() * 0.7),
                height * (0.15 + Math.random() * 0.28),
                false
              );
            }
          }
        }

        // Update rockets
        for (let i = rockets.length - 1; i >= 0; i--) {
          const r = rockets[i];
          r.trail.push({ x: r.x, y: r.y });
          if (r.trail.length > 10) r.trail.shift();

          r.x += r.vx;
          r.y += r.vy;
          r.vy *= 0.985;

          if (r.trail.length > 1) {
            ctx.beginPath();
            ctx.moveTo(r.trail[0].x, r.trail[0].y);
            for (let t = 1; t < r.trail.length; t++) {
              ctx.lineTo(r.trail[t].x, r.trail[t].y);
            }
            ctx.strokeStyle = 'rgba(232, 201, 125, 0.38)';
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }

          ctx.beginPath();
          ctx.arc(r.x, r.y, 2.2, 0, Math.PI * 2);
          ctx.fillStyle = '#fff6df';
          ctx.fill();

          if (r.y <= r.targetY || r.vy > -1.7) {
            spawnBurst(r.x, r.y, r.mega);
            rockets.splice(i, 1);
          }
        }

        // Update sparks
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        for (let i = sparks.length - 1; i >= 0; i--) {
          const sp = sparks[i];
          sp.prevX = sp.x;
          sp.prevY = sp.y;
          sp.vx *= sp.drag;
          sp.vy *= sp.drag;
          sp.vy += sp.gravity;
          sp.x += sp.vx;
          sp.y += sp.vy;
          sp.life -= 1;

          if (sp.life <= 0) {
            sparks.splice(i, 1);
            continue;
          }

          const progress = sp.life / sp.maxLife;
          const flicker = sp.shimmer ? 0.65 + 0.35 * Math.sin(frame * 0.42 + i) : 1;
          const alpha = Math.max(0, Math.pow(progress, 1.32) * flicker);

          ctx.globalAlpha = alpha * 0.78;
          ctx.strokeStyle = sp.color;
          ctx.lineWidth = sp.size * (0.65 + progress * 0.45);
          ctx.beginPath();
          ctx.moveTo(sp.prevX, sp.prevY);
          ctx.lineTo(sp.x, sp.y);
          ctx.stroke();

          ctx.globalAlpha = alpha;
          ctx.fillStyle = '#fffaf0';
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, sp.size * 0.52 * progress, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        rafId = window.requestAnimationFrame(render);
      };

      rafId = window.requestAnimationFrame(render);
      return () => {
        window.removeEventListener('resize', resize);
        window.cancelAnimationFrame(rafId);
      };
    }, [density]);

    return (
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-[2] h-full w-full"
      />
    );
  }
);
