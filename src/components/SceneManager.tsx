import { AnimatePresence, motion, type Variants } from 'framer-motion';
import type { AudioController } from '../audio/AudioController';
import type { PersonalizationSettings, SceneKey } from '../config/PersonalizationConfig';
import { CountdownScene } from './scenes/CountdownScene';
import { FinalScene } from './scenes/FinalScene';
import { IntroScene } from './scenes/IntroScene';
import { LetterScene } from './scenes/LetterScene';
import { MemoriesScene } from './scenes/MemoriesScene';
import { WishesGallery } from './scenes/WishesGallery';
import { WishingSky } from './scenes/WishingSky';

interface SceneManagerProps {
  activeScene: SceneKey;
  config: PersonalizationSettings;
  audioController: AudioController;
  onIntroRevealChange: (level: number) => void;
  onStartExperience: () => void;
  onNext: () => void;
  onReplay: () => void;
  onLaunchVolley: (count?: number, mega?: boolean) => void;
  onLaunchAt: (x: number, y: number, mega?: boolean) => void;
  onWishSparkle: () => void;
  onCelebrateStart: () => void;
}

const SCENE_TRANSITIONS: Record<SceneKey, Variants> = {
  intro: {
    initial: { opacity: 0 },
    animate: { opacity: 1, transition: { duration: 0.9 } },
    exit: { opacity: 0, scale: 1.06, filter: 'blur(12px)', transition: { duration: 0.5 } },
  },
  countdown: {
    initial: { opacity: 0, scale: 0.92, filter: 'blur(14px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: { duration: 0.6 } },
    exit: { opacity: 0, scale: 1.12, filter: 'blur(16px)', transition: { duration: 0.55 } },
  },
  wishes: {
    initial: { opacity: 0, y: 28, filter: 'blur(10px)' },
    animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.65, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, y: -20, filter: 'blur(8px)', transition: { duration: 0.42 } },
  },
  letter: {
    initial: { opacity: 0, scale: 0.94, filter: 'blur(12px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: { duration: 0.72, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, y: 24, filter: 'blur(10px)', transition: { duration: 0.45 } },
  },
  memories: {
    initial: { opacity: 0, x: -32, filter: 'blur(10px)' },
    animate: { opacity: 1, x: 0, filter: 'blur(0px)', transition: { duration: 0.68, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, x: 32, filter: 'blur(10px)', transition: { duration: 0.42 } },
  },
  sky: {
    initial: { opacity: 0, scale: 1.05, filter: 'blur(14px)' },
    animate: { opacity: 1, scale: 1, filter: 'blur(0px)', transition: { duration: 0.85, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, filter: 'blur(18px)', transition: { duration: 0.6 } },
  },
  final: {
    initial: { opacity: 0, filter: 'blur(16px)' },
    animate: { opacity: 1, filter: 'blur(0px)', transition: { duration: 1.0 } },
    exit: { opacity: 0, scale: 0.96, transition: { duration: 0.5 } },
  },
};

export function SceneManager({
  activeScene,
  config,
  audioController,
  onIntroRevealChange,
  onStartExperience,
  onNext,
  onReplay,
  onLaunchVolley,
  onLaunchAt,
  onWishSparkle,
  onCelebrateStart,
}: SceneManagerProps) {
  return (
    <main className="relative z-10 min-h-[100dvh] w-full">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeScene}
          variants={SCENE_TRANSITIONS[activeScene]}
          initial="initial"
          animate="animate"
          exit="exit"
          className="min-h-[100dvh] w-full"
        >
          {activeScene === 'intro' && (
            <IntroScene
              config={config}
              onRevealChange={onIntroRevealChange}
              onStart={onStartExperience}
            />
          )}
          {activeScene === 'countdown' && (
            <CountdownScene
              config={config}
              audioController={audioController}
              onComplete={onNext}
              onLaunchVolley={onLaunchVolley}
              onCelebrateStart={onCelebrateStart}
            />
          )}
          {activeScene === 'wishes' && (
            <WishesGallery
              config={config}
              onNext={onNext}
              onSparkle={onWishSparkle}
            />
          )}
          {activeScene === 'letter' && (
            <LetterScene config={config} onNext={onNext} />
          )}
          {activeScene === 'memories' && (
            <MemoriesScene config={config} onNext={onNext} />
          )}
          {activeScene === 'sky' && (
            <WishingSky
              config={config}
              audioController={audioController}
              onNext={onNext}
              onLaunchAt={onLaunchAt}
              onLaunchVolley={onLaunchVolley}
            />
          )}
          {activeScene === 'final' && (
            <FinalScene
              config={config}
              onReplay={onReplay}
              onLaunchVolley={onLaunchVolley}
            />
          )}
        </motion.div>
      </AnimatePresence>
    </main>
  );
}
