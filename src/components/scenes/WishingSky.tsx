import { useEffect, useState, type MouseEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';
import type { AudioController } from '../../audio/AudioController';
import type { PersonalizationSettings } from '../../config/PersonalizationConfig';
import { GlassButton } from '../ui/GlassButton';

interface WishingSkyProps {
  config: PersonalizationSettings;
  audioController: AudioController;
  onNext: () => void;
  onLaunchAt: (x: number, y: number, mega?: boolean) => void;
  onLaunchVolley: (count?: number, mega?: boolean) => void;
}

export function WishingSky({
  config,
  audioController,
  onNext,
  onLaunchAt,
  onLaunchVolley,
}: WishingSkyProps) {
  const [burstCount, setBurstCount] = useState(0);

  useEffect(() => {
    onLaunchVolley(3, true);
  }, [onLaunchVolley]);

  const handleTapSky = (e: MouseEvent<HTMLElement>) => {
    onLaunchAt(e.clientX, e.clientY, true);
    audioController.playSpark();
    setBurstCount((c) => c + 1);
  };

  return (
    <section
      onClick={handleTapSky}
      className="relative flex min-h-[100dvh] w-full cursor-crosshair flex-col items-center justify-center px-6 pb-28 pt-24 text-center select-none"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[380px] w-[380px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#e5c57a]/[0.07] blur-[110px] sm:h-[580px] sm:w-[580px]"
      />

      <motion.div
        initial={{ opacity: 0, y: 24, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
        transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 mx-auto flex max-w-2xl flex-col items-center"
      >
        <h2 className="text-glow-gold text-champagne text-balance text-[clamp(2.2rem,6vw,4rem)] font-semibold leading-tight">
          {config.sky.title}
        </h2>

        <div
          aria-hidden="true"
          className="my-7 h-px w-20 bg-gradient-to-r from-transparent via-[#e5c57a]/60 to-transparent"
        />

        <p className="max-w-[32ch] text-balance text-[clamp(1.16rem,2.7vw,1.6rem)] font-light leading-[1.85] text-[#f7f5f0]/92">
          {config.sky.quote}
        </p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="mt-7 inline-flex items-center gap-2 text-xs text-[#d5dce8]/64 sm:text-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-[#e5c57a]" />
          <span>
            {burstCount === 0
              ? config.sky.tapHint
              : `أضأت السماء بـ ${burstCount} ${burstCount === 1 ? 'أمنية' : 'أمنيات'}`}
          </span>
        </motion.div>

        <div className="mt-11 sm:mt-14" onClick={(e) => e.stopPropagation()}>
          <GlassButton variant="secondary" size="md" onClick={onNext}>
            <span>{config.sky.nextCta}</span>
            <ArrowLeft className="h-4 w-4 text-[#e5c57a]" />
          </GlassButton>
        </div>
      </motion.div>
    </section>
  );
}
