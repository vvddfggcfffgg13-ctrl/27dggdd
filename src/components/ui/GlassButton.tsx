import { useState, type MouseEvent, type ReactNode } from 'react';
import { motion } from 'framer-motion';

interface GlassButtonProps {
  children: ReactNode;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  type?: 'button' | 'submit';
  ariaLabel?: string;
  disabled?: boolean;
}

interface Ripple {
  id: number;
  x: number;
  y: number;
}

export function GlassButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  className = '',
  type = 'button',
  ariaLabel,
  disabled = false,
}: GlassButtonProps) {
  const [ripples, setRipples] = useState<Ripple[]>([]);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleClick = (e: MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev.slice(-2), { id, x, y }]);
    window.setTimeout(() => {
      setRipples((prev) => prev.filter((r) => r.id !== id));
    }, 700);
    onClick?.(e);
  };

  // Subtle magnetic pull on fine pointers (desktop only)
  const handleMouseMove = (e: MouseEvent<HTMLButtonElement>) => {
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = ((e.clientX - rect.left) / rect.width - 0.5) * 6;
    const my = ((e.clientY - rect.top) / rect.height - 0.5) * 4;
    setOffset({ x: mx, y: my });
  };

  const handleMouseLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  const sizeClasses =
    size === 'lg'
      ? 'min-h-[56px] px-9 py-3.5 text-[16px] sm:text-[17px]'
      : size === 'sm'
      ? 'min-h-[42px] px-5 py-2 text-[13px]'
      : 'min-h-[50px] px-7 py-3 text-[15px]';

  const variantClasses =
    variant === 'primary'
      ? 'glass-sweep border border-[#e8c97d]/42 bg-[linear-gradient(155deg,rgba(255,255,255,0.2)_0%,rgba(232,201,125,0.14)_44%,rgba(12,24,54,0.62)_100%)] text-[#fff8e8] shadow-[inset_0_1px_1px_rgba(255,255,255,0.44),0_14px_38px_-10px_rgba(0,0,0,0.72),0_0_28px_-8px_rgba(232,201,125,0.34)] hover:border-[#f4deb0]/65'
      : variant === 'secondary'
      ? 'glass-sweep border border-white/20 bg-[linear-gradient(145deg,rgba(255,255,255,0.12)_0%,rgba(12,22,46,0.58)_100%)] text-[#f8f6f1] shadow-[inset_0_1px_0_rgba(255,255,255,0.32),0_12px_30px_-10px_rgba(0,0,0,0.62)] hover:border-white/36'
      : 'border border-transparent bg-transparent text-[#f8f6f1]/72 hover:bg-white/[0.08] hover:text-white';

  return (
    <motion.button
      type={type}
      disabled={disabled}
      aria-label={ariaLabel}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      whileTap={{ scale: 0.955 }}
      whileHover={{ scale: 1.02 }}
      transition={{ type: 'spring', stiffness: 380, damping: 24, mass: 0.6 }}
      className={`relative inline-flex cursor-pointer items-center justify-center gap-2.5 overflow-hidden rounded-full font-medium backdrop-blur-2xl whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e8c97d]/80 focus-visible:ring-offset-2 focus-visible:ring-offset-[#04060c] disabled:cursor-not-allowed disabled:opacity-50 ${sizeClasses} ${variantClasses} ${className}`}
    >
      {/* Glass Tap Ripples */}
      {ripples.map((r) => (
        <span
          key={r.id}
          aria-hidden="true"
          className="animate-ripple pointer-events-none absolute h-12 w-12 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/30"
          style={{ left: r.x, top: r.y }}
        />
      ))}
      <span className="relative z-10 inline-flex items-center gap-2">{children}</span>
    </motion.button>
  );
}
