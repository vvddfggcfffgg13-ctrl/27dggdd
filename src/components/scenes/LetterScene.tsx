import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, Eye, MailOpen, RotateCcw } from 'lucide-react';
import type { PersonalizationSettings } from '../../config/PersonalizationConfig';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { EmojiText, UnifiedEmoji } from '../ui/UnifiedEmoji';

interface LetterSceneProps {
  config: PersonalizationSettings;
  onNext: () => void;
}

export function LetterScene({ config, onNext }: LetterSceneProps) {
  const [stage, setStage] = useState<'sealed' | 'opening' | 'open'>('sealed');
  const [typedCount, setTypedCount] = useState(0);

  const paragraphs = config.letter.paragraphs;
  const fullJoined = useMemo(() => paragraphs.join('\n\n'), [paragraphs]);
  const isComplete = typedCount >= fullJoined.length;

  const handleOpen = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    window.setTimeout(() => {
      setStage('open');
    }, 920);
  };

  useEffect(() => {
    if (stage !== 'open') return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setTypedCount(fullJoined.length);
      return;
    }
    if (typedCount >= fullJoined.length) return;

    const prev = fullJoined[typedCount - 1];
    const pause =
      prev === '\n' ? 240 : prev === '.' || prev === '؛' ? 180 : prev === '،' ? 110 : 0;

    const timer = window.setTimeout(() => {
      setTypedCount((c) => Math.min(fullJoined.length, c + 1));
    }, config.animation.typingSpeedMs + pause);

    return () => window.clearTimeout(timer);
  }, [stage, typedCount, fullJoined, config.animation.typingSpeedMs]);

  const handleRevealAll = () => {
    setTypedCount(fullJoined.length);
  };

  const handleReread = () => {
    setTypedCount(0);
  };

  // Slice visible text cleanly into paragraphs while preserving Arabic ligatures inside each <p>
  const visibleParagraphs = useMemo(() => {
    const out: { text: string; active: boolean }[] = [];
    let cursor = 0;
    for (let i = 0; i < paragraphs.length; i++) {
      const p = paragraphs[i];
      const start = cursor;
      const end = start + p.length;
      if (typedCount <= start) {
        out.push({ text: '', active: false });
      } else if (typedCount < end) {
        out.push({ text: p.slice(0, typedCount - start), active: true });
      } else {
        out.push({ text: p, active: false });
      }
      cursor = end + 2; // '\n\n'
    }
    return out;
  }, [paragraphs, typedCount]);

  return (
    <section className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 pb-28 pt-24 sm:px-8">
      {/* Calm warm centered light pool for comfortable literary reading */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e5c57a]/[0.06] blur-[120px] sm:h-[620px] sm:w-[620px]"
      />

      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div
            key="sealed-envelope"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92, y: -24, filter: 'blur(10px)' }}
            transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
            className="flex w-full max-w-[440px] flex-col items-center text-center"
          >
            <h2 className="text-glow-soft mb-2 text-[clamp(1.75rem,4.5vw,2.5rem)] font-semibold text-[#f7f5f0]">
              {config.letter.title}
            </h2>
            <p className="mb-10 text-sm font-light text-[#d5dce8]/68 sm:text-base">
              {config.letter.envelopeHint}
            </p>

            {/* 3D Glass Envelope */}
            <motion.div
              onClick={handleOpen}
              animate={stage === 'opening' ? { scale: 1.04, y: 8 } : { y: [0, -6, 0] }}
              transition={
                stage === 'opening'
                  ? { duration: 0.6, ease: [0.16, 1, 0.3, 1] }
                  : { duration: 5.8, repeat: Infinity, ease: 'easeInOut' }
              }
              style={{ perspective: 1100 }}
              className="relative mx-auto w-full max-w-[340px] cursor-pointer select-none sm:max-w-[384px]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -inset-4 rounded-[36px] bg-[#e5c57a]/[0.09] blur-2xl"
              />

              <div className="ios-glass relative h-[220px] w-full overflow-visible rounded-[26px] sm:h-[242px]">
                <motion.div
                  aria-hidden="true"
                  initial={{ y: 0, opacity: 0.75 }}
                  animate={
                    stage === 'opening'
                      ? { y: -78, opacity: 1, scale: 1.02 }
                      : { y: 0, opacity: 0.68 }
                  }
                  transition={{ duration: 0.76, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-x-4 bottom-4 top-6 rounded-[18px] border border-white/30 bg-[linear-gradient(160deg,rgba(247,245,240,0.22),rgba(229,197,122,0.12)_55%,rgba(10,22,48,0.45))] backdrop-blur-xl"
                >
                  <div className="mx-auto mt-6 space-y-2.5 px-6">
                    <div className="h-[2px] w-2/3 rounded-full bg-white/32" />
                    <div className="h-[2px] w-full rounded-full bg-white/22" />
                    <div className="h-[2px] w-4/5 rounded-full bg-white/18" />
                  </div>
                </motion.div>

                <svg
                  viewBox="0 0 384 242"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full rounded-[26px]"
                >
                  <defs>
                    <linearGradient id="lLeft" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.14)" />
                      <stop offset="100%" stopColor="rgba(10,18,40,0.48)" />
                    </linearGradient>
                    <linearGradient id="lRight" x1="1" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.12)" />
                      <stop offset="100%" stopColor="rgba(8,15,34,0.52)" />
                    </linearGradient>
                  </defs>
                  <polygon points="0,0 192,134 0,242" fill="url(#lLeft)" />
                  <polygon points="384,0 192,134 384,242" fill="url(#lRight)" />
                  <polygon
                    points="0,242 192,124 384,242"
                    fill="rgba(16,28,58,0.58)"
                    stroke="rgba(255,255,255,0.14)"
                    strokeWidth="1"
                  />
                </svg>

                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={stage === 'opening' ? { rotateX: -164 } : { rotateX: 0 }}
                  transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                  style={{ transformOrigin: 'top center', transformStyle: 'preserve-3d' }}
                  className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[132px] sm:h-[144px]"
                >
                  <svg viewBox="0 0 384 144" preserveAspectRatio="none" className="h-full w-full">
                    <defs>
                      <linearGradient id="lFlap" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
                        <stop offset="100%" stopColor="rgba(14,26,56,0.72)" />
                      </linearGradient>
                    </defs>
                    <polygon
                      points="0,0 384,0 192,138"
                      fill="url(#lFlap)"
                      stroke="rgba(255,255,255,0.26)"
                      strokeWidth="1"
                    />
                  </svg>
                </motion.div>

                <motion.div
                  animate={
                    stage === 'opening'
                      ? { scale: 0.6, opacity: 0 }
                      : { scale: 1, opacity: 1 }
                  }
                  transition={{ duration: 0.3 }}
                  className="absolute left-1/2 top-[48%] z-30 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#f2dca2]/65 bg-[radial-gradient(circle_at_30%_30%,rgba(255,246,216,0.45),rgba(196,154,68,0.4)_55%,rgba(10,22,48,0.78))] shadow-[0_8px_24px_rgba(0,0,0,0.55),0_0_20px_rgba(229,197,122,0.35)] backdrop-blur-xl"
                >
                  <span className="text-lg" aria-hidden="true">
                    <UnifiedEmoji emoji="🤍" />
                  </span>
                </motion.div>
              </div>
            </motion.div>

            <div className="mt-10">
              <GlassButton
                variant="primary"
                size="lg"
                onClick={handleOpen}
                disabled={stage === 'opening'}
              >
                <MailOpen className="h-4 w-4 text-[#e5c57a]" />
                <span><EmojiText text={config.letter.openCta} /></span>
              </GlassButton>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="editorial-letter"
            initial={{ opacity: 0, y: 40, scale: 0.95, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="flex w-full max-w-[700px] flex-col items-center"
          >
            {/* Literary Book-Page Glass Surface (Solid Deep Backdrop for Effortless Reading) */}
            <GlassCard
              glowColor="gold"
              className="w-full !bg-[linear-gradient(160deg,rgba(14,22,42,0.88)_0%,rgba(7,12,24,0.92)_100%)] p-6 sm:p-11 md:p-14"
            >
              {/* Header */}
              <div className="mb-7 flex items-center justify-between gap-4 border-b border-white/12 pb-5">
                <span className="text-sm font-medium text-[#e5c57a] sm:text-base">
                  {config.recipientName.trim()
                    ? `إلى ${config.recipientName}`
                    : config.letter.title}
                </span>
                <span className="font-display-en tabular-nums text-xs tracking-[0.28em] text-[#d5dce8]/55">
                  {config.year}
                </span>
              </div>

              {/* Full Literary Arabic Paragraphs */}
              <article
                dir={config.letter.align === 'left' ? 'ltr' : 'rtl'}
                className={`space-y-5 font-light leading-[2.1] text-[#f7f5f0]/92 sm:space-y-6 ${
                  config.letter.align === 'center'
                    ? 'text-center'
                    : config.letter.align === 'left'
                      ? 'text-left'
                      : 'text-right'
                } ${
                  config.letter.font === 'editorial_serif'
                    ? 'font-editorial-en'
                    : config.letter.font === 'system_display'
                      ? 'font-display-en'
                      : 'font-arabic'
                } ${
                  config.letter.size === 'large'
                    ? 'text-[clamp(1.12rem,2.4vw,1.3rem)]'
                    : config.letter.size === 'editorial'
                      ? 'text-[clamp(1.2rem,2.8vw,1.42rem)] leading-[2.25]'
                      : 'text-[clamp(1.02rem,2.1vw,1.18rem)]'
                }`}
              >
                {paragraphs.map((fullP, idx) => {
                  const vis = visibleParagraphs[idx];
                  return (
                    <div key={idx} className="relative">
                      <p aria-hidden="true" className="invisible select-none">
                        {fullP}
                      </p>
                      <p className="absolute inset-0">
                        <span><EmojiText text={vis.text} /></span>
                        {vis.active && (
                          <span
                            aria-hidden="true"
                            className="animate-caret mr-1 inline-block h-[1.1em] w-[2px] translate-y-[0.18em] rounded-full bg-[#e5c57a] shadow-[0_0_8px_rgba(229,197,122,0.85)]"
                          />
                        )}
                      </p>
                    </div>
                  );
                })}
              </article>

              {/* Signature & Controls inside Letter Footer */}
              <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
                <div className="min-h-[28px]">
                  {isComplete && (
                    <motion.p
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-base font-medium text-[#fff4d8] sm:text-lg"
                    >
                      <EmojiText text={config.letter.closing} />
                    </motion.p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!isComplete ? (
                    <button
                      type="button"
                      onClick={handleRevealAll}
                      className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[#e5c57a] transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{config.letter.revealAllLabel}</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleReread}
                      className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[#d5dce8]/80 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>{config.letter.rereadLabel}</span>
                    </button>
                  )}
                </div>
              </div>
            </GlassCard>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: isComplete ? 1 : 0.72, y: 0 }}
              transition={{ duration: 0.6 }}
              className="mt-8 sm:mt-10"
            >
              <GlassButton variant="primary" size="md" onClick={onNext}>
                <span>{config.letter.nextCta}</span>
                <ArrowLeft className="h-4 w-4 text-[#e5c57a]" />
              </GlassButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
