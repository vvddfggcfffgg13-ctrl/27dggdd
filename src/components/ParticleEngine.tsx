import { useEffect, useRef } from 'react';
import { UnifiedEmoji } from './ui/UnifiedEmoji';

interface ParticleEngineProps {
  parallax: { x: number; y: number };
  formYear?: boolean;
  yearText?: string;
  introReveal?: number; // 0 = dark void, 1 = unveiled
  auroraMood?: 'blue' | 'gold' | 'calm';
  floatingEmojis?: string[];
  enableFloatingEmojis?: boolean;
}

interface StarParticle {
  x: number;
  y: number;
  homeX: number;
  homeY: number;
  targetX: number;
  targetY: number;
  radius: number;
  alpha: number;
  speed: number;
  phase: number;
  depth: number;
  tone: 'pearl' | 'gold' | 'aurora' | 'platinum';
}

interface DustMote {
  x: number;
  y: number;
  radius: number;
  vx: number;
  vy: number;
  alpha: number;
  phase: number;
  depth: number;
}

const SKY_BACKDROP = '/src/assets/images/midnight_silk_sky_1798288542329.jpg';

function sampleTextTargets(
  text: string,
  width: number,
  height: number,
  maxPoints: number
): { x: number; y: number }[] {
  const off = document.createElement('canvas');
  const boxW = Math.min(width * 0.86, 680);
  const boxH = Math.min(height * 0.28, 220);
  off.width = Math.max(200, Math.floor(boxW));
  off.height = Math.max(80, Math.floor(boxH));

  const octx = off.getContext('2d');
  if (!octx) return [];

  const fontSize = Math.min(off.width * 0.34, off.height * 0.82);
  octx.clearRect(0, 0, off.width, off.height);
  octx.fillStyle = '#ffffff';
  octx.textAlign = 'center';
  octx.textBaseline = 'middle';
  octx.font = `700 ${Math.floor(fontSize)}px "SF Pro Display", -apple-system, BlinkMacSystemFont, Georgia, sans-serif`;
  octx.fillText(text, off.width / 2, off.height / 2);

  const img = octx.getImageData(0, 0, off.width, off.height).data;
  const pts: { x: number; y: number }[] = [];
  const step = width < 640 ? 5 : 4;
  const offsetX = (width - off.width) / 2;
  const offsetY = Math.max(height * 0.13, height * 0.18 - off.height * 0.35);

  for (let y = 0; y < off.height; y += step) {
    for (let x = 0; x < off.width; x += step) {
      const idx = (y * off.width + x) * 4 + 3;
      if (img[idx] > 140) {
        pts.push({ x: offsetX + x, y: offsetY + y });
      }
    }
  }

  // Shuffle and clamp to maxPoints
  for (let i = pts.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = pts[i];
    pts[i] = pts[j];
    pts[j] = tmp;
  }

  return pts.slice(0, maxPoints);
}

export function ParticleEngine({
  parallax,
  formYear = false,
  yearText = '2027',
  introReveal = 1,
  auroraMood = 'blue',
  floatingEmojis = [],
  enableFloatingEmojis = true,
}: ParticleEngineProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const parallaxRef = useRef(parallax);
  const formYearRef = useRef(formYear);

  useEffect(() => {
    parallaxRef.current = parallax;
  }, [parallax]);

  useEffect(() => {
    formYearRef.current = formYear;
  }, [formYear]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars: StarParticle[] = [];
    const motes: DustMote[] = [];

    const seed = () => {
      stars.length = 0;
      motes.length = 0;
      const isMobile = width < 768;
      const starCount = isMobile ? 160 : 260;
      const moteCount = isMobile ? 18 : 34;
      const targets = sampleTextTargets(yearText, width, height, starCount);

      for (let i = 0; i < starCount; i++) {
        const roll = Math.random();
        const hx = Math.random() * width;
        const hy = Math.random() * height;
        const tgt = targets[i] ?? { x: hx, y: hy };
        stars.push({
          x: hx,
          y: hy,
          homeX: hx,
          homeY: hy,
          targetX: tgt.x,
          targetY: tgt.y,
          radius: i < targets.length ? Math.random() * 1.35 + 0.85 : Math.random() * 1.3 + 0.35,
          alpha: Math.random() * 0.65 + 0.25,
          speed: Math.random() * 0.02 + 0.007,
          phase: Math.random() * Math.PI * 2,
          depth: Math.random() * 0.8 + 0.2,
          tone:
            roll < 0.28
              ? 'gold'
              : roll < 0.5
              ? 'aurora'
              : roll < 0.75
              ? 'platinum'
              : 'pearl',
        });
      }

      for (let i = 0; i < moteCount; i++) {
        motes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 2 + 0.7,
          vx: (Math.random() - 0.5) * 0.14,
          vy: -(Math.random() * 0.26 + 0.07),
          alpha: Math.random() * 0.3 + 0.09,
          phase: Math.random() * Math.PI * 2,
          depth: Math.random() * 0.9 + 0.25,
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    resize();
    window.addEventListener('resize', resize);

    let frame = 0;
    const render = () => {
      frame += 1;
      ctx.clearRect(0, 0, width, height);

      const px = parallaxRef.current.x;
      const py = parallaxRef.current.y;
      const assembling = formYearRef.current && !prefersReduced;

      // Render Stars (or assembled 2027 formation!)
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        if (assembling) {
          const driftX = Math.sin(frame * 0.015 + s.phase) * 1.1;
          const driftY = Math.cos(frame * 0.015 + s.phase) * 1.1;
          s.x += (s.targetX + driftX - s.x) * 0.045;
          s.y += (s.targetY + driftY - s.y) * 0.045;
        } else {
          s.x += (s.homeX - s.x) * 0.02;
          s.y += (s.homeY - s.y) * 0.02;
        }

        const twinkle = prefersReduced
          ? 0.78
          : 0.45 + 0.55 * Math.sin(frame * s.speed + s.phase);
        const alpha = assembling ? Math.min(1, s.alpha * twinkle + 0.25) : s.alpha * twinkle;
        const drawX = s.x + px * (assembling ? 5 : 14) * s.depth;
        const drawY = s.y + py * (assembling ? 4 : 10) * s.depth;

        ctx.beginPath();
        ctx.arc(drawX, drawY, s.radius, 0, Math.PI * 2);
        if (s.tone === 'gold') {
          ctx.fillStyle = `rgba(229, 197, 122, ${alpha})`;
        } else if (s.tone === 'aurora') {
          ctx.fillStyle = `rgba(148, 188, 250, ${alpha})`;
        } else if (s.tone === 'platinum') {
          ctx.fillStyle = `rgba(213, 220, 232, ${alpha})`;
        } else {
          ctx.fillStyle = `rgba(247, 245, 240, ${alpha})`;
        }
        ctx.fill();
      }

      // Dust Motes
      for (let i = 0; i < motes.length; i++) {
        const m = motes[i];
        if (!prefersReduced) {
          m.x += m.vx + Math.sin(frame * 0.01 + m.phase) * 0.12;
          m.y += m.vy;
          if (m.y < -12) {
            m.y = height + 12;
            m.x = Math.random() * width;
          }
          if (m.x < -12) m.x = width + 12;
          if (m.x > width + 12) m.x = -12;
        }

        const drawX = m.x + px * 20 * m.depth;
        const drawY = m.y + py * 14 * m.depth;
        const glow = m.radius * 3.4;
        const grad = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, glow);
        grad.addColorStop(0, `rgba(235, 210, 148, ${m.alpha})`);
        grad.addColorStop(1, 'rgba(229, 197, 122, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(drawX, drawY, glow, 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.removeEventListener('resize', resize);
      window.cancelAnimationFrame(rafId);
    };
  }, [yearText]);

  const ambientGradient =
    auroraMood === 'gold'
      ? 'radial-gradient(ellipse 68% 50% at 50% 48%, rgba(229, 197, 122, 0.11) 0%, rgba(10, 22, 48, 0.36) 48%, rgba(3, 5, 10, 0.85) 100%)'
      : auroraMood === 'calm'
      ? 'radial-gradient(ellipse 65% 48% at 50% 46%, rgba(160, 185, 225, 0.08) 0%, rgba(8, 16, 36, 0.42) 52%, rgba(3, 5, 10, 0.88) 100%)'
      : 'radial-gradient(ellipse 70% 50% at 50% 44%, rgba(79, 126, 214, 0.13) 0%, rgba(10, 22, 48, 0.38) 48%, rgba(3, 5, 10, 0.84) 100%)';

  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#03050a]">
      {/* Silk Midnight Sky Wallpaper */}
      <div
        className="absolute inset-[-4%] transition-opacity duration-[1800ms] ease-out will-change-transform"
        style={{
          opacity: introReveal * 0.88,
          transform: `translate3d(${parallax.x * -12}px, ${parallax.y * -8}px, 0) scale(1.06)`,
        }}
      >
        <img
          src={SKY_BACKDROP}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover animate-slow-drift"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).style.opacity = '0';
          }}
        />
      </div>

      {/* Measured Aurora / Midnight Lighting Wash */}
      <div
        className="absolute inset-0 transition-opacity duration-[1500ms]"
        style={{ background: ambientGradient, opacity: introReveal }}
      />

      {/* Interactive Starfield + 2027 Particle Assembly Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full transition-opacity duration-[1200ms]"
        style={{ opacity: Math.max(0.2, introReveal) }}
      />

      {/* Purposeful Subtle Floating Emojis */}
      {enableFloatingEmojis && floatingEmojis.length > 0 && (
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
          {floatingEmojis.map((emoji, idx) => (
            <span
              key={`${emoji}-${idx}`}
              className="animate-float-subtle absolute select-none text-lg opacity-[0.16] blur-[0.3px] sm:text-xl"
              style={{
                left: `${12 + ((idx * 27) % 74)}%`,
                top: `${16 + ((idx * 21) % 60)}%`,
                animationDelay: `${idx * 1.2}s`,
                animationDuration: `${7.2 + (idx % 3) * 1.6}s`,
              }}
            >
              <UnifiedEmoji emoji={emoji} />
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
