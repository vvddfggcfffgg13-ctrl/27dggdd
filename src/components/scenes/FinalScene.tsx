import { useEffect } from 'react';
import { motion } from 'framer-motion';
import type { PersonalizationSettings } from '../../config/PersonalizationConfig';
import { GlassButton } from '../ui/GlassButton';
import { EmojiText } from '../ui/UnifiedEmoji';

interface FinalSceneProps {
  config: PersonalizationSettings;
  onReplay: () => void;
  onLaunchVolley: (count?: number, mega?: boolean) => void;
}

export function FinalScene({ config, onReplay, onLaunchVolley }: FinalSceneProps) {
  useEffect(() => {
    const t = window.setTimeout(() => {
      onLaunchVolley(2, true);
    }, 1100);
    return () => window.clearTimeout(t);
  }, [onLaunchVolley]);

  return (
    <section className="relative flex min-h-[100dvh] w-full flex-col items-center justify-end px-6 pb-28 pt-[34vh] text-center sm:justify-center sm:pt-[28vh]">
      {/* Warm Halo Behind Assembled Particle '2027' */}
      <motion.div
        aria-hidden="true"
        initial={{ opacity: 0.15, scale: 0.6 }}
        animate={{ opacity: 0.78, scale: 1.05 }}
        transition={{ duration: 2.2, ease: [0.16, 1, 0.3, 1] }}
        className="pointer-events-none fixed left-1/2 top-[22%] h-[220px] w-[360px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse,rgba(229,197,122,0.16)_0%,rgba(79,126,214,0.1)_48%,transparent_76%)] blur-[56px] sm:w-[540px]"
      />

      <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
        <motion.h2
          dir="ltr"
          initial={{ opacity: 0, y: 20, filter: 'blur(10px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 1, delay: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="font-display-en text-silver-warm text-glow-soft max-w-[16ch] text-balance text-[clamp(2rem,5.5vw,3.9rem)] font-medium leading-[1.1] tracking-[0.05em]"
        >
          {config.final.heading}
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.15 }}
          className="mt-6 space-y-3 text-balance text-[clamp(1.06rem,2.3vw,1.34rem)] font-light leading-[1.85] text-[#f7f5f0]/88"
        >
          <p className="max-w-[36ch] mx-auto">{config.final.messageOne}</p>
          <p className="max-w-[34ch] mx-auto text-[#d5dce8]/80">{config.final.messageTwo}</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scaleX: 0.2 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 1.55 }}
          aria-hidden="true"
          className="my-7 h-px w-16 bg-gradient-to-r from-transparent via-[#e5c57a]/55 to-transparent"
        />

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.85, delay: 1.8 }}
          className="flex flex-col items-center gap-1.5"
        >
          <p className="text-xl font-medium text-[#fff6e2] sm:text-2xl">
            <EmojiText text={config.final.greeting} />
          </p>
          <p
            dir="ltr"
            className="font-editorial-en text-2xl italic text-[#e5c57a]/95 sm:text-[1.75rem]"
          >
            <EmojiText text={config.final.signature} />
          </p>
          {config.senderName.trim().length > 0 && (
            <p className="text-sm font-light text-[#d5dce8]/70">{config.senderName}</p>
          )}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 2.1 }}
          className="mt-10 sm:mt-12"
        >
          <GlassButton variant="primary" size="lg" onClick={onReplay}>
            {config.final.replayCta}
          </GlassButton>
        </motion.div>
      </div>
    </section>
  );
}
