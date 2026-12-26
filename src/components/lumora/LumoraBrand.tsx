interface LumoraMarkProps {
  className?: string;
}

/**
 * Original LUMORA geometric lantern-prism star emblem.
 * Designed as a clean, minimal vector mark symbolizing light, celebration, and memory.
 */
export function LumoraMark({ className = 'h-5 w-5' }: LumoraMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="lumora-mark-grad" x1="4" y1="4" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#fff4cf" />
          <stop offset="52%" stopColor="#e8c46f" />
          <stop offset="100%" stopColor="#c59338" />
        </linearGradient>
      </defs>
      {/* Faceted outer prism diamond */}
      <path
        d="M16 2.5L27.5 16L16 29.5L4.5 16L16 2.5Z"
        stroke="url(#lumora-mark-grad)"
        strokeWidth="1.65"
        strokeLinejoin="round"
        fill="rgba(232,196,111,0.12)"
      />
      {/* Inner four-point luminous star */}
      <path
        d="M16 6.8L18.1 13.9L25.2 16L18.1 18.1L16 25.2L13.9 18.1L6.8 16L13.9 13.9L16 6.8Z"
        fill="url(#lumora-mark-grad)"
      />
      {/* Central aperture gleam */}
      <circle cx="16" cy="16" r="1.8" fill="#fffaf0" />
    </svg>
  );
}

interface LumoraWordmarkProps {
  showTagline?: boolean;
  tagline?: string;
  size?: 'sm' | 'md' | 'lg';
}

export function LumoraWordmark({
  showTagline = false,
  tagline = 'Every Moment Deserves Magic.',
  size = 'md',
}: LumoraWordmarkProps) {
  const boxCls =
    size === 'lg'
      ? 'h-16 w-16 rounded-[22px]'
      : size === 'sm'
        ? 'h-8 w-8 rounded-xl'
        : 'h-9 w-9 rounded-xl';
  const iconCls = size === 'lg' ? 'h-9 w-9' : size === 'sm' ? 'h-4.5 w-4.5' : 'h-5 w-5';
  const textCls =
    size === 'lg'
      ? 'text-3xl tracking-[0.28em] sm:text-5xl'
      : size === 'sm'
        ? 'text-xs tracking-[0.24em]'
        : 'text-sm tracking-[0.26em]';

  return (
    <div className="inline-flex items-center gap-2.5">
      <span
        className={`flex shrink-0 items-center justify-center border border-[#e5c57a]/38 bg-[#e5c57a]/12 shadow-[0_8px_24px_-10px_rgba(232,196,111,0.45)] ${boxCls}`}
      >
        <LumoraMark className={iconCls} />
      </span>
      <div className="text-start leading-none">
        <span dir="ltr" className={`font-display-en block font-semibold ${textCls}`}>
          LUMORA
        </span>
        {showTagline && (
          <span className="mt-1 hidden text-[10px] font-normal opacity-65 sm:block">
            {tagline}
          </span>
        )}
      </div>
    </div>
  );
}
