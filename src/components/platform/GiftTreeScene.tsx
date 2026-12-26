import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Check,
  Edit3,
  Eye,
  Flag,
  Gift,
  Heart,
  Pause,
  Play,
  Share2,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { usePreferences } from '../../contexts/PreferencesContext';
import {
  ORNAMENT_SETS,
  TREE_BACKGROUNDS,
  TREE_STYLES,
  type GiftBoxItem,
  type GiftTreeDraft,
  type OrnamentSetId,
  type TreeStyleId,
} from '../../types/giftTree';
import { GlassButton } from '../ui/GlassButton';
import { EmojiText } from '../ui/UnifiedEmoji';
import { ConfettiCanvas } from './ConfettiCanvas';
import { ShareModal } from './ShareModal';
import { SiteFooter } from './SiteFooter';

interface GiftTreeSceneProps {
  tree: GiftTreeDraft;
  treeId?: string;
  isOwner?: boolean;
  isPreview?: boolean;
  onBack?: () => void;
  onEditTree?: () => void;
  onInteraction?: () => void;
  onSendGiftToOwner?: (ownerName: string) => void;
  onReport?: () => void;
}

const ORNAMENT_POSITIONS = [
  { x: 160, y: 122, r: 6.5, delay: 0.1 },
  { x: 138, y: 148, r: 7.5, delay: 0.6 },
  { x: 184, y: 156, r: 7, delay: 1.1 },
  { x: 122, y: 196, r: 8, delay: 0.35 },
  { x: 162, y: 188, r: 8.5, delay: 0.9 },
  { x: 198, y: 204, r: 7.5, delay: 1.4 },
  { x: 106, y: 252, r: 8.5, delay: 0.2 },
  { x: 146, y: 246, r: 9, delay: 1.2 },
  { x: 186, y: 248, r: 8, delay: 0.7 },
  { x: 216, y: 258, r: 7.5, delay: 1.6 },
  { x: 96, y: 306, r: 9, delay: 0.45 },
  { x: 134, y: 298, r: 8.5, delay: 1.0 },
  { x: 174, y: 308, r: 9.5, delay: 0.15 },
  { x: 212, y: 302, r: 8.5, delay: 1.35 },
];

const GARLAND_BULBS = [
  { x: 142, y: 126, d: 0 },
  { x: 158, y: 132, d: 0.4 },
  { x: 176, y: 128, d: 0.8 },
  { x: 122, y: 176, d: 0.2 },
  { x: 144, y: 184, d: 0.6 },
  { x: 168, y: 183, d: 1.0 },
  { x: 192, y: 176, d: 0.3 },
  { x: 102, y: 228, d: 0.7 },
  { x: 128, y: 238, d: 0.1 },
  { x: 158, y: 241, d: 0.5 },
  { x: 188, y: 237, d: 0.9 },
  { x: 216, y: 226, d: 0.4 },
  { x: 86, y: 286, d: 0.3 },
  { x: 116, y: 298, d: 0.8 },
  { x: 148, y: 303, d: 0.2 },
  { x: 180, y: 300, d: 0.6 },
  { x: 210, y: 292, d: 1.1 },
  { x: 232, y: 282, d: 0.5 },
];

const SNOWFLAKES = Array.from({ length: 22 }, (_, i) => ({
  id: i,
  left: ((i * 37 + 9) % 94) + 3,
  size: 2 + (i % 4) * 1.4,
  duration: 9 + (i % 6) * 2.4,
  delay: -(i * 0.9),
  opacity: 0.28 + (i % 4) * 0.14,
}));

export function MiniGiftTreeIllustration({
  styleId = 'royal_pine',
  ornamentSetId = 'champagne_gold',
  className = 'h-48 w-auto',
}: {
  styleId?: TreeStyleId;
  ornamentSetId?: OrnamentSetId;
  className?: string;
}) {
  const style = TREE_STYLES[styleId] || TREE_STYLES.royal_pine;
  const ornaments = ORNAMENT_SETS[ornamentSetId] || ORNAMENT_SETS.champagne_gold;
  const gradId = `mini-tree-${styleId}`;

  return (
    <svg
      viewBox="0 0 260 300"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={style.leafLight} />
          <stop offset="52%" stopColor={style.leafMid} />
          <stop offset="100%" stopColor={style.leafDark} />
        </linearGradient>
        <radialGradient id={`${gradId}-glow`} cx="50%" cy="40%" r="55%">
          <stop offset="0%" stopColor={style.glow} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <ellipse cx="130" cy="170" rx="95" ry="110" fill={`url(#${gradId}-glow)`} />
      <rect x="118" y="246" width="24" height="32" rx="6" fill={style.trunk} />
      <path d="M130 56 C112 96 88 122 68 142 C96 150 164 150 192 142 C172 122 148 96 130 56 Z" fill={`url(#${gradId})`} />
      <path d="M130 98 C104 146 74 176 48 198 C90 208 170 208 212 198 C186 176 156 146 130 98 Z" fill={`url(#${gradId})`} />
      <path d="M130 144 C96 196 60 226 32 248 C82 260 178 260 228 248 C200 226 164 196 130 144 Z" fill={`url(#${gradId})`} />
      {/* Star */}
      <path
        d="M130 22 L136 39 L154 40 L139 50 L145 67 L130 57 L115 67 L121 50 L106 40 L124 39 Z"
        fill={style.starColor}
      />
      {[
        { x: 112, y: 122 },
        { x: 148, y: 126 },
        { x: 96, y: 176 },
        { x: 132, y: 172 },
        { x: 164, y: 180 },
        { x: 78, y: 230 },
        { x: 118, y: 226 },
        { x: 156, y: 232 },
        { x: 184, y: 226 },
      ].map((pos, idx) => (
        <circle
          key={idx}
          cx={pos.x}
          cy={pos.y}
          r={5.5 + (idx % 2)}
          fill={ornaments.colors[idx % ornaments.colors.length]}
          className="animate-twinkle"
          style={{ animationDelay: `${idx * 0.25}s` }}
        />
      ))}
      {/* Mini gift boxes */}
      <rect x="64" y="256" width="38" height="28" rx="5" fill="#1c2c52" />
      <rect x="80" y="256" width="6" height="28" fill="#f0c869" />
      <rect x="158" y="254" width="40" height="30" rx="5" fill="#6d2138" />
      <rect x="175" y="254" width="6" height="30" fill="#f4c88c" />
    </svg>
  );
}

export function GiftTreeScene({
  tree,
  treeId,
  isOwner = false,
  isPreview = false,
  onBack,
  onEditTree,
  onInteraction,
  onSendGiftToOwner,
  onReport,
}: GiftTreeSceneProps) {
  const { t, isArabic } = usePreferences();
  const stylePreset = TREE_STYLES[tree.styleId] || TREE_STYLES.royal_pine;
  const bgPreset = TREE_BACKGROUNDS[tree.backgroundId] || TREE_BACKGROUNDS.midnight_sky;
  const ornamentPreset = ORNAMENT_SETS[tree.ornamentSetId] || ORNAMENT_SETS.champagne_gold;

  const [openedIds, setOpenedIds] = useState<Record<string, boolean>>({});
  const [activeBox, setActiveBox] = useState<GiftBoxItem | null>(null);
  const [revealStep, setRevealStep] = useState<'lid' | 'revealed'>('lid');
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [showShare, setShowShare] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);

  const glowMultiplier =
    tree.lightingIntensity === 'radiant'
      ? 1.28
      : tree.lightingIntensity === 'soft'
        ? 0.58
        : 0.92;

  const canPlayMusic = Boolean(tree.musicEnabled && tree.musicUrl);

  useEffect(() => {
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [tree.musicUrl, tree.musicEnabled]);

  useEffect(() => {
    if (!activeBox) return;
    setRevealStep('lid');
    const timer = window.setTimeout(() => {
      setRevealStep('revealed');
    }, 340);
    return () => window.clearTimeout(timer);
  }, [activeBox]);

  const toggleMusic = async () => {
    const el = audioRef.current;
    if (!el || !canPlayMusic) return;
    if (isPlaying) {
      el.pause();
      setIsPlaying(false);
      return;
    }
    try {
      await el.play();
      setIsPlaying(true);
    } catch {
      setIsPlaying(false);
    }
  };

  const handleOpenBox = (box: GiftBoxItem) => {
    setActiveBox(box);
    const alreadyOpened = Boolean(openedIds[box.id]);
    if (!alreadyOpened) {
      setOpenedIds((prev) => ({ ...prev, [box.id]: true }));
      if (!isPreview && onInteraction) {
        onInteraction();
      }
    }
    if (tree.enableConfetti) {
      setConfettiTrigger((c) => c + 1);
    }
  };

  const openedCount = useMemo(
    () => tree.boxes.filter((b) => openedIds[b.id]).length,
    [tree.boxes, openedIds]
  );

  const isLightBg = Boolean(bgPreset.isLight);
  const surfaceGlassClass = isLightBg
    ? 'bg-white/75 border-black/10 text-[#161922] shadow-[0_14px_34px_-16px_rgba(22,25,34,0.18)] backdrop-blur-2xl'
    : 'bg-white/[0.08] border-white/15 text-[#f7f5f0] shadow-[0_18px_46px_-18px_rgba(0,0,0,0.72)] backdrop-blur-2xl';

  const modalGlassClass = isLightBg
    ? 'bg-[#fcfaf6]/95 border-black/12 text-[#161922]'
    : 'ios-glass-modal text-[#f7f5f0]';

  const starGradId = `tree-star-${tree.styleId}`;
  const treeGradId = `tree-body-${tree.styleId}`;
  const treeShadowGradId = `tree-shadow-${tree.styleId}`;

  return (
    <div
      className="relative min-h-[100dvh] w-full overflow-x-hidden transition-colors duration-700"
      style={{
        background: bgPreset.background,
        color: bgPreset.textPrimary,
      }}
    >
      {/* Hidden audio element — NEVER autoplays; starts only via explicit user click */}
      {canPlayMusic && (
        <audio
          ref={audioRef}
          src={tree.musicUrl}
          loop
          preload="none"
          onEnded={() => setIsPlaying(false)}
          onPause={() => setIsPlaying(false)}
          onPlay={() => setIsPlaying(true)}
        />
      )}

      {/* Ambient Falling Snow */}
      {tree.enableSnow && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden" aria-hidden="true">
          {SNOWFLAKES.map((flake) => (
            <span
              key={flake.id}
              className="animate-snow absolute -top-4 rounded-full"
              style={{
                left: `${flake.left}%`,
                width: `${flake.size}px`,
                height: `${flake.size}px`,
                backgroundColor: isLightBg ? 'rgba(154,122,52,0.45)' : 'rgba(255,255,255,0.85)',
                opacity: flake.opacity,
                animationDuration: `${flake.duration}s`,
                animationDelay: `${flake.delay}s`,
              }}
            />
          ))}
        </div>
      )}

      {/* Confetti Burst Canvas */}
      <ConfettiCanvas
        trigger={confettiTrigger}
        enabled={tree.enableConfetti}
        colors={[...ornamentPreset.colors, '#f0c869', '#ffffff']}
      />

      {/* Top Glass Action Bar */}
      {!isPreview && (
        <header className="sticky top-0 z-30 border-b border-white/[0.08] px-4 py-3 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {onBack && (
                <button
                  type="button"
                  onClick={onBack}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition hover:opacity-100 ${surfaceGlassClass}`}
                >
                  <ArrowRight className={`h-3.5 w-3.5 ${isArabic ? '' : 'rotate-180'}`} />
                  <span>{isOwner ? t('لحظاتي', 'My Moments') : t('الرئيسية', 'Home')}</span>
                </button>
              )}
              {isOwner && onEditTree && (
                <button
                  type="button"
                  onClick={onEditTree}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition hover:border-[#e5c57a]/60 ${surfaceGlassClass}`}
                >
                  <Edit3 className="h-3.5 w-3.5 text-[#e5c57a]" />
                  <span>{t('تعديل الشجرة', 'Edit Tree')}</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              {canPlayMusic && (
                <button
                  type="button"
                  onClick={() => void toggleMusic()}
                  aria-label={isPlaying ? t('إيقاف الموسيقى', 'Pause music') : t('تشغيل الموسيقى', 'Play music')}
                  className={`inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border px-3.5 text-xs font-medium transition ${surfaceGlassClass}`}
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5 text-[#e5c57a]" />
                  ) : (
                    <Play className="h-3.5 w-3.5 text-[#e5c57a]" />
                  )}
                  <span className="hidden sm:inline">
                    {isPlaying ? t('إيقاف اللحن', 'Pause') : t('تشغيل اللحن', 'Music')}
                  </span>
                </button>
              )}
              {treeId && (
                <button
                  type="button"
                  onClick={() => setShowShare(true)}
                  className="inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full border border-[#e5c57a]/45 bg-[#e5c57a]/18 px-3.5 text-xs font-semibold text-[#e5c57a] transition hover:bg-[#e5c57a]/28"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  <span>{t('مشاركة', 'Share')}</span>
                </button>
              )}
            </div>
          </div>
        </header>
      )}

      {/* Owner Stats Strip */}
      {isOwner && !isPreview && (
        <div className="relative z-20 mx-auto mt-4 flex max-w-5xl flex-wrap items-center justify-center gap-2 px-4">
          <div className={`inline-flex items-center gap-4 rounded-full border px-4 py-1.5 text-xs ${surfaceGlassClass}`}>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Eye className="h-3.5 w-3.5 text-[#e5c57a]" />
              {tree.viewsCount || 0} {t('مشاهدة', 'views')}
            </span>
            <span className="opacity-30">|</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Gift className="h-3.5 w-3.5 text-[#e5c57a]" />
              {tree.interactionsCount || 0} {t('فتح هدية', 'box opens')}
            </span>
            <span className="opacity-30">|</span>
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <Sparkles className="h-3.5 w-3.5 text-[#e5c57a]" />
              {tree.boxes.length} {t('صناديق', 'boxes')}
            </span>
          </div>
        </div>
      )}

      <main className={`relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 text-center ${isPreview ? 'py-6' : 'pb-20 pt-8 sm:pt-10'}`}>
        {/* Header Title */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55 }}
          className="max-w-2xl"
        >
          <span
            className="inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-medium"
            style={{
              borderColor: isLightBg ? 'rgba(154,122,52,0.32)' : 'rgba(232,201,125,0.32)',
              backgroundColor: isLightBg ? 'rgba(154,122,52,0.1)' : 'rgba(232,201,125,0.12)',
              color: isLightBg ? '#8a661f' : '#f6df9d',
            }}
          >
            <Sparkles className="h-3 w-3" />
            <span>{t('شجرة الهدايا التفاعلية', 'Interactive Gift Tree')}</span>
          </span>

          <h1 className="mt-3 text-balance text-2xl font-bold tracking-tight sm:text-4xl">
            {tree.title || t('شجرة الهدايا', 'Gift Tree')}
          </h1>

          {tree.ownerName && (
            <p className="mt-1.5 text-sm font-medium" style={{ color: isLightBg ? '#8f6920' : '#ebd08a' }}>
              {t(`باسم: ${tree.ownerName}`, `For: ${tree.ownerName}`)}
            </p>
          )}

          {tree.welcomeMessage && (
            <p className="mx-auto mt-2.5 max-w-xl text-sm font-light leading-relaxed" style={{ color: bgPreset.textMuted }}>
              <EmojiText text={tree.welcomeMessage} />
            </p>
          )}

          {/* In-preview music toggle pill */}
          {isPreview && canPlayMusic && (
            <button
              type="button"
              onClick={() => void toggleMusic()}
              className={`mt-4 inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 text-xs font-medium ${surfaceGlassClass}`}
            >
              <Volume2 className="h-3.5 w-3.5 text-[#e5c57a]" />
              <span>{isPlaying ? t('إيقاف الموسيقى', 'Pause Music') : t('تشغيل موسيقى الشجرة', 'Play Tree Music')}</span>
            </button>
          )}
        </motion.div>

        {/* Centerpiece Interactive Layered SVG Tree */}
        <div className="relative mt-4 flex w-full max-w-[360px] flex-col items-center sm:max-w-[400px]">
          {/* Ambient radial aura behind tree */}
          <div
            aria-hidden="true"
            className="animate-tree-glow pointer-events-none absolute inset-x-4 top-8 h-[320px] rounded-full blur-[58px]"
            style={{
              background: stylePreset.glow,
              opacity: 0.65 * glowMultiplier,
            }}
          />

          <svg
            viewBox="0 0 320 390"
            className="relative z-10 h-auto w-full drop-shadow-[0_24px_40px_rgba(0,0,0,0.45)]"
            role="img"
            aria-label={tree.title || t('شجرة الهدايا التفاعلية', 'Interactive Gift Tree')}
          >
            <defs>
              <linearGradient id={treeGradId} x1="0.2" y1="0" x2="0.8" y2="1">
                <stop offset="0%" stopColor={stylePreset.leafLight} />
                <stop offset="48%" stopColor={stylePreset.leafMid} />
                <stop offset="100%" stopColor={stylePreset.leafDark} />
              </linearGradient>
              <linearGradient id={treeShadowGradId} x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="rgba(0,0,0,0.28)" />
                <stop offset="50%" stopColor="rgba(255,255,255,0.08)" />
                <stop offset="100%" stopColor="rgba(0,0,0,0.34)" />
              </linearGradient>
              <radialGradient id={starGradId} cx="50%" cy="50%" r="55%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="45%" stopColor={stylePreset.starColor} />
                <stop offset="100%" stopColor="rgba(255,220,120,0)" />
              </radialGradient>
              <filter id="ornamentGlow" x="-60%" y="-60%" width="220%" height="220%">
                <feGaussianBlur stdDeviation="3.2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Floor Glow Ellipse */}
            <ellipse
              cx="160"
              cy="358"
              rx="126"
              ry="20"
              fill={bgPreset.floorGlow}
              style={{ opacity: glowMultiplier }}
            />

            {/* Wooden Trunk with depth highlight */}
            <rect x="142" y="314" width="36" height="46" rx="8" fill={stylePreset.trunk} />
            <rect x="142" y="314" width="12" height="46" rx="4" fill="rgba(255,255,255,0.09)" />

            {/* Layered Boughs (bottom to top for crisp overlap) */}
            <g>
              {/* Tier 4 (Bottom wide bough) */}
              <path
                d="M160 198 C122 252 80 288 46 318 C92 332 228 332 274 318 C240 288 198 252 160 198 Z"
                fill={`url(#${treeGradId})`}
              />
              <path
                d="M160 198 C122 252 80 288 46 318 C92 332 228 332 274 318 C240 288 198 252 160 198 Z"
                fill={`url(#${treeShadowGradId})`}
              />
              {/* Tier 3 */}
              <path
                d="M160 150 C126 198 88 232 60 260 C102 272 218 272 260 260 C232 232 194 198 160 150 Z"
                fill={`url(#${treeGradId})`}
              />
              <path
                d="M160 150 C126 198 88 232 60 260 C102 272 218 272 260 260 C232 232 194 198 160 150 Z"
                fill={`url(#${treeShadowGradId})`}
              />
              {/* Tier 2 */}
              <path
                d="M160 104 C132 146 102 178 78 202 C114 214 206 214 242 202 C218 178 188 146 160 104 Z"
                fill={`url(#${treeGradId})`}
              />
              {/* Tier 1 (Top crown) */}
              <path
                d="M160 66 C140 98 118 124 100 144 C126 154 194 154 220 144 C202 124 180 98 160 66 Z"
                fill={`url(#${treeGradId})`}
              />
            </g>

            {/* Curved Garland Strings & Twinkling Bulbs */}
            {tree.enableGarland && (
              <g>
                <path
                  d="M134 126 Q160 142 186 126 M112 176 Q160 198 208 176 M92 228 Q160 256 228 228 M76 284 Q160 318 244 284"
                  stroke={ornamentPreset.garlandColor}
                  strokeWidth="1.5"
                  strokeOpacity="0.55"
                  fill="none"
                />
                {GARLAND_BULBS.map((b, i) => (
                  <circle
                    key={i}
                    cx={b.x}
                    cy={b.y}
                    r={3.2}
                    fill={ornamentPreset.garlandColor}
                    filter="url(#ornamentGlow)"
                    className="animate-twinkle"
                    style={{
                      animationDelay: `${b.d}s`,
                      opacity: Math.min(1, 0.72 * glowMultiplier),
                    }}
                  />
                ))}
              </g>
            )}

            {/* Shaded Metallic Ornaments */}
            <g>
              {ORNAMENT_POSITIONS.map((pos, idx) => {
                const color = ornamentPreset.colors[idx % ornamentPreset.colors.length];
                return (
                  <g key={idx}>
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={pos.r}
                      fill={color}
                      filter={tree.lightingIntensity === 'radiant' ? 'url(#ornamentGlow)' : undefined}
                      className="animate-twinkle"
                      style={{
                        animationDelay: `${pos.delay}s`,
                        animationDuration: `${3.2 + (idx % 3) * 0.8}s`,
                      }}
                    />
                    <circle
                      cx={pos.x - pos.r * 0.32}
                      cy={pos.y - pos.r * 0.32}
                      r={pos.r * 0.28}
                      fill="rgba(255,255,255,0.72)"
                    />
                  </g>
                );
              })}
            </g>

            {/* Glowing Star Topper */}
            <g>
              <circle
                cx="160"
                cy="48"
                r={36 * glowMultiplier}
                fill={`url(#${starGradId})`}
                className="animate-tree-glow"
              />
              <path
                d="M160 18 L167.5 39 L190 40 L172 53 L178.5 74 L160 61.5 L141.5 74 L148 53 L130 40 L152.5 39 Z"
                fill={stylePreset.starColor}
                filter="url(#ornamentGlow)"
              />
            </g>
          </svg>
        </div>

        {/* Gift Boxes Section Beneath the Tree */}
        <section className="relative z-20 -mt-3 w-full max-w-4xl">
          <div className="mb-4 flex flex-wrap items-center justify-center gap-2 text-xs" style={{ color: bgPreset.textMuted }}>
            <Gift className="h-3.5 w-3.5 text-[#e5c57a]" />
            <span>
              {tree.boxes.length === 0
                ? t('لا توجد صناديق هدايا بعد', 'No gift boxes yet')
                : t(
                    `اضغط على أي صندوق لفتحه · تم فتح ${openedCount} من ${tree.boxes.length}`,
                    `Tap any box to unwrap · ${openedCount} of ${tree.boxes.length} opened`
                  )}
            </span>
          </div>

          {tree.boxes.length > 0 && (
            <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4">
              {tree.boxes.map((box, idx) => {
                const isOpened = Boolean(openedIds[box.id]);
                return (
                  <motion.button
                    key={box.id}
                    type="button"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(idx * 0.05, 0.35), type: 'spring', stiffness: 280, damping: 24 }}
                    whileHover={{ y: -6, scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleOpenBox(box)}
                    aria-label={t(`فتح صندوق: ${box.label}`, `Open gift box: ${box.label}`)}
                    className={`group relative flex cursor-pointer flex-col items-center rounded-[24px] border p-4 text-center transition-shadow hover:shadow-[0_24px_50px_-20px_rgba(232,201,125,0.45)] focus:outline-none focus:ring-2 focus:ring-[#e5c57a] ${surfaceGlassClass}`}
                  >
                    {/* Opened badge */}
                    {isOpened && (
                      <span
                        title={t('تم الفتح', 'Opened')}
                        className="absolute end-2.5 top-2.5 flex h-5 w-5 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-300 ring-1 ring-emerald-400/45"
                      >
                        <Check className="h-3 w-3" />
                      </span>
                    )}

                    {/* Crafted CSS Gift Box with Ribbon & Bow */}
                    <div className="relative mb-3 mt-1 flex h-20 w-24 items-end justify-center">
                      {/* Soft pedestal glow */}
                      <div
                        className="pointer-events-none absolute -bottom-1 h-4 w-20 rounded-full blur-md transition-opacity group-hover:opacity-100"
                        style={{ backgroundColor: `${box.ribbonColor}55`, opacity: isOpened ? 0.35 : 0.7 }}
                      />

                      {/* Bow loops */}
                      <div className="pointer-events-none absolute top-0 flex items-end justify-center gap-0.5">
                        <span
                          className="h-5 w-6 -rotate-18 rounded-full border-2"
                          style={{ borderColor: box.ribbonColor, backgroundColor: `${box.ribbonColor}28` }}
                        />
                        <span
                          className="h-5 w-6 rotate-18 rounded-full border-2"
                          style={{ borderColor: box.ribbonColor, backgroundColor: `${box.ribbonColor}28` }}
                        />
                      </div>

                      {/* Lid */}
                      <div
                        className={`relative z-20 h-4 w-[94px] rounded-t-md rounded-b-sm shadow-md transition-transform duration-300 ${
                          isOpened ? '-translate-y-2.5 -rotate-6' : 'group-hover:-translate-y-1'
                        }`}
                        style={{
                          position: 'absolute',
                          top: '14px',
                          backgroundColor: box.boxColor,
                          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.32), 0 6px 12px rgba(0,0,0,0.35)',
                        }}
                      >
                        <div
                          className="mx-auto h-full w-3.5"
                          style={{ backgroundColor: box.ribbonColor }}
                        />
                      </div>

                      {/* Box Body */}
                      <div
                        className="relative h-12 w-[84px] overflow-hidden rounded-b-xl shadow-lg"
                        style={{
                          backgroundColor: box.boxColor,
                          boxShadow: 'inset 0 6px 12px rgba(0,0,0,0.22), inset 0 -4px 8px rgba(0,0,0,0.26)',
                        }}
                      >
                        <div
                          className="absolute inset-y-0 left-1/2 w-3.5 -translate-x-1/2"
                          style={{ backgroundColor: box.ribbonColor }}
                        />
                        <div
                          className="absolute inset-x-0 top-1/2 h-2.5 -translate-y-1/2 opacity-90"
                          style={{ backgroundColor: box.ribbonColor }}
                        />
                        <div className="absolute inset-0 bg-[linear-gradient(125deg,rgba(255,255,255,0.22)_0%,transparent_48%,rgba(0,0,0,0.18)_100%)]" />
                      </div>
                    </div>

                    <p className="line-clamp-1 text-sm font-semibold">
                      {box.label || t('هدية مفاجئة', 'Surprise Gift')}
                    </p>
                    {box.senderName && (
                      <p className="mt-0.5 line-clamp-1 text-[11px]" style={{ color: bgPreset.textMuted }}>
                        {t(`من: ${box.senderName}`, `From: ${box.senderName}`)}
                      </p>
                    )}
                    <span
                      className="mt-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium"
                      style={{
                        backgroundColor: isOpened ? 'rgba(52,211,153,0.14)' : 'rgba(232,201,125,0.16)',
                        color: isOpened ? '#34d399' : isLightBg ? '#8f6920' : '#f4d990',
                      }}
                    >
                      {isOpened ? t('أعد الفتح', 'Open again') : t('اضغط للفتح', 'Tap to open')}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          )}
        </section>

        {/* Honest Visitor Action: Send a real digital gift to the tree owner via /create?to= */}
        {!isPreview && !isOwner && onSendGiftToOwner && (
          <div className="relative z-20 mt-10 flex flex-col items-center gap-3">
            <GlassButton
              variant="primary"
              size="lg"
              onClick={() => onSendGiftToOwner(tree.ownerName || tree.title)}
            >
              <Heart className="h-4 w-4" />
              <span>
                {tree.ownerName
                  ? t(`أرسل هدية رقمية لـ ${tree.ownerName}`, `Send a digital gift to ${tree.ownerName}`)
                  : t('أرسل هدية رقمية لصاحب الشجرة', 'Send a digital gift to tree owner')}
              </span>
            </GlassButton>
            <p className="max-w-md text-[11px] font-light" style={{ color: bgPreset.textMuted }}>
              {t(
                'ستنتقل إلى منشئ الهدايا لصناعة رابط هدية خاص وموثّق باسم صاحب الشجرة.',
                'Opens the gift creator to craft your own private gift link addressed to the owner.'
              )}
            </p>
          </div>
        )}

        {/* Footer report link for non-owners */}
        {!isPreview && !isOwner && onReport && (
          <button
            type="button"
            onClick={onReport}
            className="mt-8 inline-flex cursor-pointer items-center gap-1.5 text-[11px] opacity-55 transition hover:opacity-100"
          >
            <Flag className="h-3 w-3" />
            <span>{t('إبلاغ عن محتوى غير مناسب', 'Report inappropriate content')}</span>
          </button>
        )}
      </main>

      {/* Cinematic Gift Box Opening Modal */}
      <AnimatePresence>
        {activeBox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveBox(null)}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/72 p-4 backdrop-blur-xl"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.88, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 16 }}
              transition={{ type: 'spring', stiffness: 300, damping: 26 }}
              onClick={(e) => e.stopPropagation()}
              className={`relative max-h-[88dvh] w-full max-w-md overflow-y-auto rounded-[32px] border p-6 text-center sm:p-7 ${modalGlassClass}`}
            >
              <button
                type="button"
                onClick={() => setActiveBox(null)}
                aria-label={t('إغلاق الصندوق', 'Close box')}
                className={`absolute end-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border ${surfaceGlassClass}`}
              >
                <X className="h-4 w-4" />
              </button>

              {/* Glowing opening emblem */}
              <motion.div
                initial={{ scale: 0.7, rotate: -8 }}
                animate={{ scale: revealStep === 'revealed' ? 1 : 1.12, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl shadow-lg"
                style={{
                  background: `linear-gradient(135deg, ${activeBox.boxColor}, ${activeBox.ribbonColor})`,
                  boxShadow: `0 12px 34px -8px ${activeBox.ribbonColor}`,
                }}
              >
                <Gift className="h-8 w-8 text-white drop-shadow" />
              </motion.div>

              <p
                className="mt-4 text-xs font-medium tracking-wide"
                style={{ color: isLightBg ? '#8f6920' : '#ebd08a' }}
              >
                {activeBox.senderName
                  ? t(`هدية خاصة من ${activeBox.senderName}`, `Special gift from ${activeBox.senderName}`)
                  : t('مفاجأة من تحت الشجرة', 'A Surprise From Under the Tree')}
              </p>

              <h2 className="mt-1 text-xl font-bold sm:text-2xl">
                {activeBox.label || t('هدية خاصة', 'Special Gift')}
              </h2>

              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: revealStep === 'revealed' ? 1 : 0, y: revealStep === 'revealed' ? 0 : 12 }}
                transition={{ duration: 0.45 }}
                className="mt-4 space-y-4"
              >
                {activeBox.imageUrl && (
                  <div className="overflow-hidden rounded-[22px] border border-white/15 bg-black/20">
                    <img
                      src={activeBox.imageUrl}
                      alt={activeBox.label || t('صورة الهدية', 'Gift image')}
                      loading="lazy"
                      referrerPolicy="no-referrer"
                      className="max-h-64 w-full object-cover"
                    />
                  </div>
                )}

                <div
                  className="rounded-2xl border p-4 text-sm leading-relaxed whitespace-pre-wrap"
                  style={{
                    borderColor: isLightBg ? 'rgba(22,25,34,0.1)' : 'rgba(255,255,255,0.12)',
                    backgroundColor: isLightBg ? 'rgba(255,255,255,0.75)' : 'rgba(255,255,255,0.05)',
                  }}
                >
                  <EmojiText text={activeBox.message || t('أتمنى لك لحظات تفيض بالفرح والنور.', 'Wishing you moments filled with joy and light.')} />
                </div>

                <GlassButton
                  variant="secondary"
                  size="md"
                  className="w-full"
                  onClick={() => setActiveBox(null)}
                >
                  <span>{t('العودة إلى الشجرة', 'Back to Tree')}</span>
                </GlassButton>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {!isPreview && <SiteFooter compact />}

      {/* Share Modal */}
      {treeId && (
        <ShareModal
          isOpen={showShare}
          greetingId={treeId}
          title={tree.title}
          recipientName={tree.ownerName}
          occasionLabel={t('شجرة هدايا تفاعلية', 'Interactive Gift Tree')}
          onClose={() => setShowShare(false)}
        />
      )}
    </div>
  );
}
