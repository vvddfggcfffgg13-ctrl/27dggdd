import { Fragment, useEffect, useState } from 'react';

const TWEMOJI_BASE = 'https://cdn.jsdelivr.net/gh/jdecked/twemoji@15.1.0/assets/svg';
const EMOJI_SEGMENT_RE =
  /(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic})*)/gu;

/**
 * Converts a Unicode emoji string to its Twemoji SVG hex codepoint sequence.
 * Strips standalone U+FE0F variation selectors unless combined with U+200D (ZWJ).
 */
export function emojiToCodePoint(emoji: string): string {
  const hasZwj = emoji.includes('\u200D');
  const codes: string[] = [];
  for (const ch of Array.from(emoji)) {
    const cp = ch.codePointAt(0);
    if (cp === undefined) continue;
    if (cp === 0xfe0f && !hasZwj) continue;
    codes.push(cp.toString(16));
  }
  return codes.join('-');
}

/**
 * Detects Apple operating systems (iOS, iPadOS, macOS) where the authentic
 * Apple Color Emoji font is natively installed.
 */
export function isApplePlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const platform = navigator.platform || '';
  if (/iPhone|iPad|iPod|Macintosh|MacIntel/i.test(ua) || /Mac|iPhone|iPad|iPod/i.test(platform)) {
    return true;
  }
  // iPadOS 13+ desktop mode detection
  if (platform === 'MacIntel' && typeof navigator.maxTouchPoints === 'number' && navigator.maxTouchPoints > 1) {
    return true;
  }
  return false;
}

let cachedAppleFlag: boolean | null = null;
function useIsApple(): boolean {
  const [apple, setApple] = useState<boolean>(() => {
    if (cachedAppleFlag !== null) return cachedAppleFlag;
    return true; // SSR / first paint safe default
  });

  useEffect(() => {
    if (cachedAppleFlag === null) {
      cachedAppleFlag = isApplePlatform();
    }
    setApple(cachedAppleFlag);
  }, []);

  return apple;
}

interface UnifiedEmojiProps {
  emoji: string;
  label?: string;
  className?: string;
}

/**
 * Cross-platform unified emoji renderer:
 * - On iOS/iPadOS/macOS: renders authentic native Apple Color Emoji.
 * - On Android/Windows/Linux: renders crisp Twemoji SVG (CC-BY 4.0, legally
 *   redistributable) for uniform color artwork across all browsers, with
 *   graceful fallback to native text emoji if offline.
 */
export function UnifiedEmoji({ emoji, label, className = '' }: UnifiedEmojiProps) {
  const isApple = useIsApple();
  const [imgFailed, setImgFailed] = useState(false);

  if (!emoji) return null;

  if (isApple || imgFailed) {
    return (
      <span
        className={`emoji-apple inline-block align-middle leading-none ${className}`}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
      >
        {emoji}
      </span>
    );
  }

  const code = emojiToCodePoint(emoji);
  if (!code) {
    return (
      <span
        className={`emoji-apple inline-block align-middle leading-none ${className}`}
        aria-hidden={!label}
      >
        {emoji}
      </span>
    );
  }

  return (
    <img
      src={`${TWEMOJI_BASE}/${code}.svg`}
      alt={label || emoji}
      loading="lazy"
      decoding="async"
      draggable={false}
      onError={() => setImgFailed(true)}
      className={`inline-block h-[1.08em] w-[1.08em] shrink-0 align-[-0.14em] select-none object-contain ${className}`}
    />
  );
}

/**
 * Splits text strings containing emojis and renders each emoji through
 * UnifiedEmoji for consistent cross-device appearance in prose, quotes,
 * messages, and cards.
 */
export function EmojiText({ text, className }: { text: string; className?: string }) {
  if (!text) return null;
  const parts = text.split(EMOJI_SEGMENT_RE);
  return (
    <span className={className}>
      {parts.map((part, idx) =>
        idx % 2 === 1 ? <UnifiedEmoji key={idx} emoji={part} /> : <Fragment key={idx}>{part}</Fragment>
      )}
    </span>
  );
}
