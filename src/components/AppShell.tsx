import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { MotionConfig } from 'framer-motion';
import { AudioController } from '../audio/AudioController';
import {
  personalizationConfig,
  type PersonalizationSettings,
  type SceneKey,
} from '../config/PersonalizationConfig';
import { DEFAULT_EFFECTS, TEMPLATE_PRESETS, type EffectsConfig, type TemplateId } from '../types/platform';
import { FireworksEngine, type FireworksHandle, type FireworksMode } from './FireworksEngine';
import { ParticleEngine } from './ParticleEngine';
import { PremiumMusicPlayer } from './PremiumMusicPlayer';
import { SceneManager } from './SceneManager';
import { FloatingNav } from './ui/FloatingNav';

interface AppShellProps {
  customConfig?: PersonalizationSettings;
  templateId?: TemplateId;
  effects?: Partial<EffectsConfig>;
  topBanner?: ReactNode;
  onExit?: () => void;
}

export function AppShell({
  customConfig,
  templateId = 'apple_liquid_glass',
  effects,
  topBanner,
}: AppShellProps) {
  const activeConfig = customConfig ?? personalizationConfig;
  const preset = TEMPLATE_PRESETS[templateId] || TEMPLATE_PRESETS.apple_liquid_glass;
  const resolvedEffects = { ...DEFAULT_EFFECTS, ...(effects || {}) };
  const scenes = activeConfig.sceneOrder;

  const [sceneIndex, setSceneIndex] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [introReveal, setIntroReveal] = useState(0.2);
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const fireworksRef = useRef<FireworksHandle | null>(null);
  const audioRef = useRef<AudioController | null>(null);
  const musicSrcRef = useRef<string>(activeConfig.music.src);

  if (!audioRef.current) {
    audioRef.current = new AudioController(
      activeConfig.music.src,
      activeConfig.music.fallbackDurationSec
    );
  }

  useEffect(() => {
    const controller = audioRef.current;
    controller?.init();
    return () => {
      controller?.destroy();
    };
  }, []);

  // Re-create audio controller only if custom music src URL changes
  useEffect(() => {
    if (musicSrcRef.current !== activeConfig.music.src) {
      musicSrcRef.current = activeConfig.music.src;
      audioRef.current?.destroy();
      audioRef.current = new AudioController(
        activeConfig.music.src,
        activeConfig.music.fallbackDurationSec
      );
      audioRef.current.init();
    }
  }, [activeConfig.music.src, activeConfig.music.fallbackDurationSec]);

  useEffect(() => {
    if (!activeConfig.animation.enableParallax) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      setParallax({ x: nx, y: ny });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [activeConfig.animation.enableParallax]);

  const safeIdx = Math.min(sceneIndex, Math.max(0, scenes.length - 1));
  const activeScene: SceneKey = scenes[safeIdx] ?? scenes[0];

  const fireworksMode: FireworksMode = useMemo(() => {
    switch (activeScene) {
      case 'intro':
        return 'off';
      case 'countdown':
        return isCelebrating ? 'celebration' : 'countdown';
      case 'wishes':
        return 'gentle';
      case 'letter':
        return 'off';
      case 'memories':
        return 'off';
      case 'sky':
        return 'interactive';
      case 'final':
        return 'gentle';
      default:
        return 'gentle';
    }
  }, [activeScene, isCelebrating]);

  const auroraMood = useMemo<'blue' | 'gold' | 'calm'>(() => {
    if (templateId === 'golden_celebration' || activeScene === 'letter' || activeScene === 'final') {
      return 'gold';
    }
    if (activeScene === 'wishes' || activeScene === 'memories') return 'calm';
    return 'blue';
  }, [activeScene, templateId]);

  const floatingEmojis = useMemo(() => {
    switch (activeScene) {
      case 'countdown':
        return isCelebrating ? ['✨', '🎆', '💫'] : [];
      case 'wishes':
        return ['🦋', '🕊️', '✨'];
      case 'letter':
        return ['🤍'];
      case 'sky':
        return ['🌌', '✨'];
      case 'final':
        return ['✨', '💫', '🤍'];
      default:
        return [];
    }
  }, [activeScene, isCelebrating]);

  const goToIndex = useCallback(
    (idx: number) => {
      const clamped = Math.max(0, Math.min(scenes.length - 1, idx));
      if (scenes[clamped] !== 'countdown') setIsCelebrating(false);
      if (scenes[clamped] !== 'intro') setIntroReveal(1);
      setSceneIndex(clamped);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [scenes]
  );

  const handleStart = useCallback(() => {
    setHasInteracted(true);
    setIntroReveal(1);
    if (resolvedEffects.musicEnabled) {
      void audioRef.current?.play();
    }
    if (resolvedEffects.fireworks) {
      fireworksRef.current?.launchVolley(2, false);
    }
    goToIndex(safeIdx + 1);
  }, [goToIndex, safeIdx, resolvedEffects.musicEnabled, resolvedEffects.fireworks]);

  const handleNext = useCallback(() => goToIndex(safeIdx + 1), [goToIndex, safeIdx]);
  const handleBack = useCallback(() => goToIndex(safeIdx - 1), [goToIndex, safeIdx]);

  const handleSelectScene = useCallback(
    (key: SceneKey) => {
      const idx = scenes.indexOf(key);
      if (idx === -1) return;
      if (!hasInteracted && idx > 0) {
        setHasInteracted(true);
        if (resolvedEffects.musicEnabled) {
          void audioRef.current?.play();
        }
      }
      goToIndex(idx);
    },
    [scenes, hasInteracted, goToIndex, resolvedEffects.musicEnabled]
  );

  const handleReplay = useCallback(() => goToIndex(0), [goToIndex]);
  const handleLaunchVolley = useCallback((count = 3, mega = true) => {
    fireworksRef.current?.launchVolley(count, mega);
  }, []);
  const handleLaunchAt = useCallback((x: number, y: number, mega = true) => {
    fireworksRef.current?.launchAt(x, y, mega);
  }, []);
  const handleWishSparkle = useCallback(() => {
    fireworksRef.current?.launchAt(
      window.innerWidth * (0.28 + Math.random() * 0.44),
      window.innerHeight * (0.16 + Math.random() * 0.24),
      false
    );
  }, []);
  const handleCelebrateStart = useCallback(() => setIsCelebrating(true), []);

  return (
    <MotionConfig reducedMotion="user">
      <div
        className={`relative min-h-[100dvh] w-full overflow-x-hidden transition-colors duration-700 ${
          preset.isLight ? 'template-light' : ''
        }`}
        style={{
          backgroundColor: preset.bgBase,
          color: preset.textPrimary,
        }}
      >
        {/* Template Tint Overlay for Distinct Template Identities */}
        {templateId !== 'apple_liquid_glass' && (
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[1] opacity-85"
            style={{ background: preset.previewGradient }}
          />
        )}

        {!preset.isLight && resolvedEffects.particles && (
          <ParticleEngine
            parallax={parallax}
            formYear={activeScene === 'final'}
            yearText={activeConfig.final.year}
            introReveal={activeScene === 'intro' ? introReveal : 1}
            auroraMood={auroraMood}
            floatingEmojis={floatingEmojis}
            enableFloatingEmojis={activeConfig.animation.enableFloatingEmojis}
          />
        )}

        <FireworksEngine
          ref={fireworksRef}
          mode={!resolvedEffects.fireworks || (preset.isLight && activeScene !== 'sky') ? 'off' : fireworksMode}
          density={activeConfig.animation.fireworksDensity}
        />

        {topBanner}

        <FloatingNav
          scenes={scenes}
          current={activeScene}
          year={activeConfig.year}
          onSelect={handleSelectScene}
          onBack={safeIdx > 0 ? handleBack : undefined}
        />

        <SceneManager
          activeScene={activeScene}
          config={activeConfig}
          audioController={audioRef.current}
          onIntroRevealChange={setIntroReveal}
          onStartExperience={handleStart}
          onNext={handleNext}
          onReplay={handleReplay}
          onLaunchVolley={handleLaunchVolley}
          onLaunchAt={handleLaunchAt}
          onWishSparkle={handleWishSparkle}
          onCelebrateStart={handleCelebrateStart}
        />

        {resolvedEffects.musicEnabled && (
          <PremiumMusicPlayer
            controller={audioRef.current}
            config={activeConfig}
            hasInteracted={hasInteracted}
          />
        )}
      </div>
    </MotionConfig>
  );
}
