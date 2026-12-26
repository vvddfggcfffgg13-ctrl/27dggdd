import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import type { PersonalizationSettings } from '../../config/PersonalizationConfig';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { UnifiedEmoji } from '../ui/UnifiedEmoji';

interface WishesGalleryProps {
  config: PersonalizationSettings;
  onNext: () => void;
  onSparkle?: () => void;
}

export function WishesGallery({ config, onNext, onSparkle }: WishesGalleryProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    const next = selectedId === id ? null : id;
    setSelectedId(next);
    if (next) onSparkle?.();
  };

  return (
    <section className="relative flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 pb-28 pt-24 sm:px-8">
      <div className="mx-auto w-full max-w-[980px]">
        <motion.div
          initial={{ opacity: 0, y: 18, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
          className="mb-9 text-center sm:mb-12"
        >
          <h2 className="text-glow-soft text-balance text-[clamp(1.85rem,4.6vw,2.9rem)] font-semibold leading-tight text-[#f7f5f0]">
            {config.wishes.title}
          </h2>
          <p className="mt-2.5 text-sm font-light text-[#d5dce8]/65 sm:text-base">
            {config.wishes.subtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
          {config.wishes.items.map((wish, idx) => {
            const isActive = selectedId === wish.id;
            const glowCardColor =
              wish.glow === 'gold'
                ? 'gold'
                : wish.glow === 'aurora'
                ? 'blue'
                : 'silver';

            const borderStyle = isActive
              ? wish.glow === 'gold'
                ? 'border-[#e5c57a]/55 shadow-[0_0_40px_-8px_rgba(229,197,122,0.42)]'
                : wish.glow === 'aurora'
                ? 'border-[#7ea4e3]/55 shadow-[0_0_40px_-8px_rgba(79,126,214,0.45)]'
                : 'border-white/45 shadow-[0_0_40px_-8px_rgba(213,220,232,0.34)]'
              : 'hover:border-white/28';

            return (
              <motion.div
                key={wish.id}
                layout
                initial={{ opacity: 0, y: 24, filter: 'blur(8px)' }}
                animate={{
                  opacity: 1,
                  y: 0,
                  filter: 'blur(0px)',
                  scale: isActive ? 1.035 : 1,
                }}
                transition={{
                  opacity: { duration: 0.55, delay: 0.08 + idx * 0.075 },
                  y: { duration: 0.62, delay: 0.08 + idx * 0.075, ease: [0.16, 1, 0.3, 1] },
                  scale: { type: 'spring', stiffness: 320, damping: 24 },
                }}
                className={isActive ? 'z-20' : 'z-10'}
              >
                <GlassCard
                  interactive
                  glowColor={isActive ? glowCardColor : 'none'}
                  onClick={() => handleSelect(wish.id)}
                  className={`flex h-full min-h-[138px] cursor-pointer flex-col justify-between p-5 text-right transition-all duration-300 sm:min-h-[158px] sm:p-6 ${borderStyle}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <motion.span
                      animate={{
                        scale: isActive ? 1.24 : 1,
                        rotate: isActive ? [0, -6, 6, 0] : 0,
                      }}
                      transition={{ duration: 0.45 }}
                      className="inline-block select-none text-2xl sm:text-[26px]"
                      aria-hidden="true"
                    >
                      <UnifiedEmoji emoji={wish.emoji} />
                    </motion.span>
                    <span
                      aria-hidden="true"
                      className={`mt-1 h-1.5 w-1.5 rounded-full transition-opacity duration-300 ${
                        isActive ? 'bg-[#e5c57a] opacity-100' : 'bg-white/25 opacity-40'
                      }`}
                    />
                  </div>

                  <div className="mt-4">
                    <h3 className="text-[16.5px] font-medium leading-[1.6] text-[#f7f5f0] sm:text-[17.5px]">
                      {wish.title}
                    </h3>
                    <AnimatePresence initial={false}>
                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, height: 0, marginTop: 0 }}
                          animate={{ opacity: 1, height: 'auto', marginTop: 10 }}
                          exit={{ opacity: 0, height: 0, marginTop: 0 }}
                          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                          className="overflow-hidden text-[13.5px] font-light leading-[1.75] text-[#d5dce8]/84"
                        >
                          {wish.detail}
                        </motion.p>
                      )}
                    </AnimatePresence>
                  </div>
                </GlassCard>
              </motion.div>
            );
          })}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55 }}
          className="mt-10 flex justify-center sm:mt-12"
        >
          <GlassButton variant="primary" size="md" onClick={onNext}>
            <span>{config.wishes.nextCta}</span>
            <ArrowLeft className="h-4 w-4 text-[#e5c57a]" />
          </GlassButton>
        </motion.div>
      </div>
    </section>
  );
}
