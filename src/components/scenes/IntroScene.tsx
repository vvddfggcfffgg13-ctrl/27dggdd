import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { PersonalizationSettings } from '../../config/PersonalizationConfig';
import { GlassButton } from '../ui/GlassButton';
import { EmojiText } from '../ui/UnifiedEmoji';

interface IntroSceneProps {
  config: PersonalizationSettings;
  onRevealChange: (level: number) => void;
  onStart: () => void;
}

export function IntroScene({ config, onRevealChange, onStart }: IntroSceneProps) {
  const [stage, setStage] = useState<'star' | 'glow' | 'content'>('star');
  const [launching, setLaunching] = useState(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setStage('content');
      onRevealChange(1);
      return;
    }

    onRevealChange(0.18);
    const t1 = window.setTimeout(() => {
      setStage('glow');
      onRevealChange(0.62);
    }, 850);
    const t2 = window.setTimeout(() => {
      setStage('content');
      onRevealChange(1);
    }, 1750);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
  }, [onRevealChange]);

  const handleDiscover = () => {
    setLaunching(true);
    window.setTimeout(() => {
      onStart();
    }, 380);
  };

  return (
    <section className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-6 pb-20 pt-20 text-center">
      {/* Awakening Central Star Point */}
      <motion.div
        aria-hidden="true"
        initial={{ scale: 0, opacity: 0 }}
        animate={
          stage === 'star'
            ? { scale: [0, 1.4, 1], opacity: 1 }
            : stage === 'glow'
            ? { scale: 1.8, opacity: 0.7 }
            : { scale: 0.9, opacity: 0 }
        }
        transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed left-1/2 top-1/2 z-10 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#fffaf0] shadow-[0_0_24px_8px_rgba(247,245,240,0.75),0_0_70px_28px_rgba(79,126,214,0.45)]"
      />

      {/* Spreading Light Veil */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0, scale: 0.2 }}
        animate={
          stage === 'star'
            ? { opacity: 0.22, scale: 0.45 }
            : { opacity: 0.85, scale: 1.15 }
        }
        transition={{ duration: 1.8, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed left-1/2 top-1/2 z-[1] h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(79,126,214,0.16)_0%,rgba(229,197,122,0.08)_36%,transparent_72%)] blur-[72px] sm:h-[620px] sm:w-[620px]"
      />

      {/* Expanding Flash on Start Click */}
      <AnimatePresence>
        {launching && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0.75, scale: 0.2 }}
            animate={{ opacity: 0, scale: 3.6 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
            className="pointer-events-none fixed left-1/2 top-1/2 z-50 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,250,235,0.88)_0%,rgba(229,197,122,0.34)_38%,transparent_72%)] blur-xl"
          />
        )}
      </AnimatePresence>

      {/* Revealed Opening Copy */}
      <AnimatePresence>
        {stage === 'content' && (
          <motion.div
            initial={{ opacity: 0, y: 20, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 mx-auto flex max-w-2xl flex-col items-center"
          >
            <h1
              dir="ltr"
              className="font-display-en text-silver-warm text-glow-soft max-w-[20ch] text-balance text-[clamp(1.7rem,4.6vw,3.35rem)] font-medium leading-[1.16] tracking-[0.06em]"
            >
              {config.intro.eyebrow}
            </h1>

            <motion.div
              initial={{ opacity: 0, scaleX: 0.2 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 0.8, delay: 0.3 }}
              aria-hidden="true"
              className="my-7 h-px w-16 bg-gradient-to-r from-transparent via-[#e5c57a]/55 to-transparent sm:my-8 sm:w-20"
            />

            {config.recipientName.trim().length > 0 && (
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.38 }}
                className="mb-3 text-lg font-medium text-[#e5c57a]"
              >
                {config.recipientName}
              </motion.p>
            )}

            <motion.p
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.42 }}
              className="max-w-[34ch] text-balance text-[clamp(1.12rem,2.4vw,1.42rem)] font-light leading-[1.85] text-[#f7f5f0]/90"
            >
              {config.intro.quote}
            </motion.p>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.68 }}
              className="mt-4 text-[clamp(0.98rem,2vw,1.18rem)] font-light text-[#d5dce8]/70"
            >
              {config.intro.teaser}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.85, delay: 0.92 }}
              className="mt-11 sm:mt-14"
            >
              <GlassButton
                variant="primary"
                size="lg"
                onClick={handleDiscover}
                className="min-w-[224px]"
              >
                <EmojiText text={config.intro.cta} />
              </GlassButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
