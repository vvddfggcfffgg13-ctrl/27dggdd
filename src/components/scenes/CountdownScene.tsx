import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Volume2, VolumeX } from 'lucide-react';
import type { AudioController } from '../../audio/AudioController';
import type { PersonalizationSettings } from '../../config/PersonalizationConfig';

interface CountdownSceneProps {
  config: PersonalizationSettings;
  audioController: AudioController;
  onComplete: () => void;
  onLaunchVolley: (count?: number, mega?: boolean) => void;
  onCelebrateStart: () => void;
}

export function CountdownScene({
  config,
  audioController,
  onComplete,
  onLaunchVolley,
  onCelebrateStart,
}: CountdownSceneProps) {
  const [count, setCount] = useState<number>(config.countdown.startFrom);
  const [phase, setPhase] = useState<'counting' | 'year' | 'welcome'>('counting');
  const [sfxEnabled, setSfxEnabled] = useState(true);

  useEffect(() => {
    if (phase === 'counting') {
      if (sfxEnabled) {
        audioController.playTick(count === 1 ? 660 : count === 2 ? 550 : 440);
      }
      onLaunchVolley(1, false);
      const t = window.setTimeout(() => {
        if (count > 1) {
          setCount((c) => c - 1);
        } else {
          setPhase('year');
        }
      }, 1050);
      return () => window.clearTimeout(t);
    }

    if (phase === 'year') {
      onCelebrateStart();
      onLaunchVolley(4, true);
      if (sfxEnabled) audioController.playCelebration();
      const t = window.setTimeout(() => {
        setPhase('welcome');
      }, 1450);
      return () => window.clearTimeout(t);
    }

    const done = window.setTimeout(() => {
      onComplete();
    }, 2800);
    return () => window.clearTimeout(done);
  }, [phase, count, sfxEnabled, audioController, onLaunchVolley, onCelebrateStart, onComplete]);

  return (
    <section className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-6 pb-24 pt-20 text-center">
      {/* Optional Celebration Sound Toggle */}
      <button
        type="button"
        onClick={() => setSfxEnabled((prev) => !prev)}
        aria-label={sfxEnabled ? config.countdown.soundOnLabel : config.countdown.soundOffLabel}
        className="ios-glass-subtle absolute left-5 top-20 z-20 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#d5dce8]/80 transition-colors hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a] sm:left-8"
      >
        {sfxEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
      </button>

      <AnimatePresence mode="wait">
        {phase === 'counting' && (
          <motion.div
            key={`num-${count}`}
            initial={{ opacity: 0, scale: 0.48, filter: 'blur(22px)' }}
            animate={{ opacity: 1, scale: 1.04, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.48, filter: 'blur(16px)' }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex items-center justify-center"
          >
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.45, opacity: 0.75 }}
              animate={{ scale: 2.35, opacity: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute h-48 w-48 rounded-full border border-[#e5c57a]/45 sm:h-64 sm:w-64"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute h-48 w-48 rounded-full bg-[#4f7ed6]/18 blur-3xl sm:h-64 sm:w-64"
            />
            <span className="numeral-3d font-display-en tabular-nums select-none text-[clamp(8.5rem,28vw,16rem)] font-semibold leading-none tracking-[-0.04em]">
              {count}
            </span>
          </motion.div>
        )}

        {phase === 'year' && (
          <motion.div
            key="year-3d"
            initial={{ opacity: 0, scale: 0.7, rotateX: 28, filter: 'blur(24px)' }}
            animate={{ opacity: 1, scale: 1, rotateX: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 1.18, filter: 'blur(10px)' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            style={{ perspective: 900 }}
            className="relative flex flex-col items-center justify-center"
          >
            <motion.div
              aria-hidden="true"
              initial={{ scale: 0.2, opacity: 0.9 }}
              animate={{ scale: 3.1, opacity: 0 }}
              transition={{ duration: 1.25, ease: [0.16, 1, 0.3, 1] }}
              className="pointer-events-none absolute h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,244,210,0.65)_0%,rgba(229,197,122,0.22)_40%,transparent_72%)] blur-xl"
            />
            <span className="numeral-3d font-display-en tabular-nums select-none text-[clamp(4.8rem,18vw,11.5rem)] font-bold leading-none tracking-[-0.03em]">
              {config.year}
            </span>
          </motion.div>
        )}

        {phase === 'welcome' && (
          <motion.div
            key="welcome-2027"
            initial={{ opacity: 0, y: 24, scale: 0.94, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(8px)' }}
            transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center"
          >
            <h2
              dir="ltr"
              className="font-display-en text-champagne text-glow-gold text-balance text-[clamp(2.5rem,7.8vw,5.4rem)] font-semibold leading-[1.06] tracking-[0.04em]"
            >
              {config.countdown.heading}
            </h2>
            <p className="mt-5 max-w-md text-balance text-[clamp(1.12rem,2.4vw,1.48rem)] font-light text-[#f7f5f0]/88">
              {config.countdown.subtitle}
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={onComplete}
        className="absolute bottom-24 left-1/2 -translate-x-1/2 cursor-pointer rounded-full px-4 py-2 text-xs text-[#d5dce8]/48 transition-colors hover:text-[#e5c57a] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#e5c57a] sm:bottom-10"
      >
        {config.countdown.skipLabel}
      </button>
    </section>
  );
}
