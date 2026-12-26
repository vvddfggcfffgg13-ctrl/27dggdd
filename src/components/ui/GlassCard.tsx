import { useState, type MouseEvent, type ReactNode } from 'react';

interface GlassCardProps {
  children: ReactNode;
  className?: string;
  glowColor?: 'gold' | 'blue' | 'silver' | 'none';
  onClick?: () => void;
  interactive?: boolean;
}

export function GlassCard({
  children,
  className = '',
  glowColor = 'none',
  onClick,
  interactive = false,
}: GlassCardProps) {
  const [spot, setSpot] = useState({ x: 50, y: 20, active: false });

  const handleMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!interactive && !onClick) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  const handleMouseLeave = () => {
    setSpot((prev) => ({ ...prev, active: false }));
  };

  const glowBg =
    glowColor === 'gold'
      ? 'rgba(232, 201, 125, 0.14)'
      : glowColor === 'blue'
      ? 'rgba(77, 120, 201, 0.16)'
      : glowColor === 'silver'
      ? 'rgba(216, 224, 240, 0.12)'
      : 'transparent';

  return (
    <div
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`ios-glass overflow-hidden rounded-[30px] ${className}`}
    >
      {/* Dynamic Liquid Glass Pointer Highlight */}
      {(interactive || onClick) && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spot.active ? 1 : 0,
            background: `radial-gradient(320px circle at ${spot.x}% ${spot.y}%, rgba(255,255,255,0.12), transparent 65%)`,
          }}
        />
      )}

      {/* Ambient Color Wash */}
      {glowColor !== 'none' && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 h-44 w-3/4 -translate-x-1/2 rounded-full blur-3xl"
          style={{ backgroundColor: glowBg }}
        />
      )}

      {/* Crisp Specular Top Edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/40 to-transparent"
      />

      <div className="relative z-10">{children}</div>
    </div>
  );
}
