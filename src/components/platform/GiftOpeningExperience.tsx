import { useState, type ReactNode } from 'react';
import { Flag, Gift, Mail, PartyPopper, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { playCelebrationChime } from '../../utils/ambientAudio';
import { usePreferences } from '../../contexts/PreferencesContext';
import { getOccasionById } from '../../data/occasions';
import {
  DEFAULT_EFFECTS,
  DEFAULT_GAMES,
  TEMPLATE_PRESETS,
  type EffectsConfig,
  type GamesConfig,
  type GreetingEditorDraft,
} from '../../types/platform';
import { buildExperienceConfigFromDraft } from '../../lib/greetingsService';
import { AppShell } from '../AppShell';
import { UnifiedEmoji } from '../ui/UnifiedEmoji';
import { ConfettiCanvas } from './ConfettiCanvas';
import { InteractiveGamesHub } from './InteractiveGamesHub';

interface GiftOpeningExperienceProps {
  draft: GreetingEditorDraft;
  topBanner?: ReactNode;
  onInteraction?: () => void;
  onReport?: () => void;
}

export function GiftOpeningExperience({
  draft,
  topBanner,
  onInteraction,
  onReport,
}: GiftOpeningExperienceProps) {
  const { t, isArabic } = usePreferences();
  const preset = TEMPLATE_PRESETS[draft.templateId] || TEMPLATE_PRESETS.apple_liquid_glass;
  const occasion = getOccasionById(draft.occasionId);
  const initialEffects: EffectsConfig = { ...DEFAULT_EFFECTS, ...(draft.effects || {}) };
  const games: GamesConfig = { ...DEFAULT_GAMES, ...(draft.games || {}) };

  const [effects, setEffects] = useState<EffectsConfig>(initialEffects);
  const [stage, setStage] = useState<'sealed' | 'opening' | 'opened'>(
    initialEffects.giftBox3d ? 'sealed' : 'opened'
  );
  const [sfxEnabled, setSfxEnabled] = useState(true);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [showGames, setShowGames] = useState(false);
  const isEnvelopeStyle = preset.openingStyle === 'envelope';

  const handleOpenGift = () => {
    if (stage !== 'sealed') return;
    setStage('opening');
    setConfettiTrigger((n) => n + 1);
    if (sfxEnabled) {
      try {
        playCelebrationChime();
      } catch {
        // ignore audio context errors
      }
    }
    onInteraction?.();
    window.setTimeout(() => {
      setStage('opened');
    }, 950);
  };

  const triggerExtraSurprise = () => {
    setConfettiTrigger((n) => n + 1);
    if (sfxEnabled) {
      try {
        playCelebrationChime();
      } catch {
        // ignore
      }
    }
    onInteraction?.();
  };

  const config = buildExperienceConfigFromDraft(draft);

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden">
      <ConfettiCanvas
        trigger={confettiTrigger}
        enabled={effects.confetti}
        colors={[preset.accent, preset.accentSecondary, '#f7f5f0', '#e8b4bc']}
      />

      {stage !== 'opened' ? (
        <div
          className="relative flex min-h-[100dvh] flex-col items-center justify-center px-5 py-16 text-center"
          style={{
            background: preset.previewGradient,
            color: preset.textPrimary,
          }}
        >
          {/* Ambient glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none fixed left-1/2 top-1/2 h-96 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-[100px]"
            style={{ backgroundColor: preset.accent }}
          />

          <div className="relative z-10 flex max-w-md flex-col items-center">
            <span
              className="mb-4 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-medium"
              style={{
                borderColor: `${preset.accent}45`,
                backgroundColor: `${preset.accent}18`,
                color: preset.accent,
              }}
            >
              {occasion?.emoji ? (
                <UnifiedEmoji emoji={occasion.emoji} className="text-sm" />
              ) : (
                <Gift className="h-3.5 w-3.5" />
              )}
              <span>
                {draft.customOccasion || (isArabic ? occasion?.labelAr : occasion?.labelEn) || t('هدية خاصة', 'Special Gift')}
              </span>
            </span>

            <h1 className="text-2xl font-bold leading-snug sm:text-4xl">
              {draft.recipientName
                ? t(`هدية خاصة إلى ${draft.recipientName}`, `A Special Gift for ${draft.recipientName}`)
                : draft.title}
            </h1>
            <p className="mt-2.5 text-sm opacity-75">
              {draft.senderName
                ? t(`مُرسلة من ${draft.senderName} عبر LUMORA`, `From ${draft.senderName} via LUMORA`)
                : isEnvelopeStyle
                  ? t('اضغط على الظرف لفتح رسالتك الخاصة', 'Tap the envelope to open your letter')
                  : t('اضغط على صندوق الهدية لفتح المفاجأة', 'Tap the gift box to reveal your surprise')}
            </p>

            {/* Subtle SFX Toggle */}
            <button
              type="button"
              onClick={() => setSfxEnabled((s) => !s)}
              className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-3 py-1 text-[11px] opacity-80 backdrop-blur hover:opacity-100"
            >
              {sfxEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3 opacity-60" />}
              <span>{sfxEnabled ? t('مؤثرات صوتية مفعّلة', 'Chime SFX On') : t('صامت', 'SFX Off')}</span>
            </button>

            {/* Interactive Envelope OR 3D Gift Box */}
            {isEnvelopeStyle ? (
              <button
                type="button"
                onClick={handleOpenGift}
                aria-label={t('افتح الظرف', 'Open Envelope')}
                className={`group relative mt-8 flex h-44 w-64 cursor-pointer items-center justify-center rounded-2xl border border-white/20 shadow-[0_28px_60px_rgba(0,0,0,0.45)] transition-all duration-700 ${
                  stage === 'opening' ? 'scale-110 -translate-y-6 opacity-0' : 'animate-gift-float hover:scale-105'
                }`}
                style={{
                  background: `linear-gradient(155deg, ${preset.bgBase}, rgba(255,255,255,0.08))`,
                }}
              >
                {/* Envelope flap */}
                <div
                  className={`absolute inset-x-0 top-0 h-24 origin-top transition-transform duration-700 ${
                    stage === 'opening' ? 'scale-y-0' : 'group-hover:-translate-y-1'
                  }`}
                  style={{
                    clipPath: 'polygon(0 0, 50% 100%, 100% 0)',
                    background: `linear-gradient(180deg, ${preset.accent}, ${preset.accentSecondary})`,
                    opacity: 0.9,
                  }}
                />
                {/* Wax seal */}
                <div
                  className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border-2 border-white/60 shadow-lg"
                  style={{ backgroundColor: preset.accent }}
                >
                  <Mail className="h-5 w-5 text-[#171206]" />
                </div>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleOpenGift}
                aria-label={t('افتح الهدية', 'Open Gift')}
                className={`group relative mt-8 flex h-48 w-48 cursor-pointer items-center justify-center rounded-3xl transition-all duration-700 ${
                  stage === 'opening' ? 'scale-125 opacity-0 -translate-y-6' : 'animate-gift-float hover:scale-105'
                }`}
                style={{ perspective: '900px' }}
              >
                <div
                  className={`absolute left-1/2 top-5 z-20 h-10 w-40 -translate-x-1/2 rounded-xl border border-white/25 shadow-xl transition-all duration-700 ${
                    stage === 'opening' ? '-translate-y-16 -rotate-12 opacity-0' : 'group-hover:-translate-y-2'
                  }`}
                  style={{
                    background: `linear-gradient(145deg, ${preset.accent}, ${preset.accentSecondary})`,
                  }}
                >
                  <div className="absolute left-1/2 top-0 h-full w-5 -translate-x-1/2 bg-white/30" />
                  <div
                    className="absolute -top-4 left-1/2 h-5 w-10 -translate-x-1/2 rounded-full border-2 border-white/60"
                    style={{ backgroundColor: preset.accent }}
                  />
                </div>
                <div
                  className="relative top-6 flex h-32 w-36 items-center justify-center rounded-2xl border border-white/20 shadow-[0_28px_60px_rgba(0,0,0,0.55)]"
                  style={{
                    background: `linear-gradient(160deg, ${preset.bgBase}, #172038)`,
                  }}
                >
                  <div
                    className="h-full w-5 opacity-90"
                    style={{
                      background: `linear-gradient(180deg, ${preset.accent}, ${preset.accentSecondary})`,
                    }}
                  />
                  <div
                    className="absolute left-0 top-1/2 h-4 w-full -translate-y-1/2 opacity-80"
                    style={{
                      background: `linear-gradient(90deg, ${preset.accent}, ${preset.accentSecondary})`,
                    }}
                  />
                  <Gift className="absolute h-10 w-10 drop-shadow" style={{ color: '#fff8ea' }} />
                </div>
              </button>
            )}

            <button
              type="button"
              onClick={handleOpenGift}
              className="mt-8 inline-flex h-12 cursor-pointer items-center gap-2 rounded-full px-8 text-sm font-semibold text-[#171206] shadow-[0_12px_34px_rgba(240,200,105,0.3)] transition hover:scale-[1.03]"
              style={{
                background: `linear-gradient(180deg, #f6dc95, ${preset.accent})`,
              }}
            >
              <Sparkles className="h-4 w-4" />
              <span>{t('افتح الهدية الآن', 'Open Your Gift')}</span>
            </button>

            <button
              type="button"
              onClick={() => setStage('opened')}
              className="mt-4 cursor-pointer text-xs opacity-60 hover:opacity-100"
            >
              {t('الدخول مباشرة للمشاهد', 'Skip directly to scenes')}
            </button>
          </div>
        </div>
      ) : (
        <AppShell
          customConfig={config}
          templateId={draft.templateId}
          effects={effects}
          topBanner={
            <>
              {topBanner}
              {/* Compact Controls Bar */}
              <div className="fixed bottom-20 right-4 z-40 flex items-center gap-1.5 sm:bottom-6 sm:left-6 sm:right-auto">
                {games.enabled && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowGames(true);
                      onInteraction?.();
                    }}
                    className="ios-glass inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium text-[#f5d78c] hover:text-white"
                  >
                    <PartyPopper className="h-3.5 w-3.5" />
                    <span>{t('الألعاب والمفاجآت', 'Games')}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={triggerExtraSurprise}
                  title={t('مفاجأة إضافية', 'Extra Surprise')}
                  className="ios-glass-subtle flex h-9 w-9 cursor-pointer items-center justify-center rounded-full opacity-85 hover:opacity-100"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#f0c869]" />
                </button>

                <button
                  type="button"
                  onClick={() => setEffects((e) => ({ ...e, musicEnabled: !e.musicEnabled }))}
                  title={effects.musicEnabled ? t('إيقاف الموسيقى', 'Mute music') : t('تشغيل الموسيقى', 'Enable music')}
                  className="ios-glass-subtle flex h-9 w-9 cursor-pointer items-center justify-center rounded-full opacity-85 hover:opacity-100"
                >
                  {effects.musicEnabled ? <Volume2 className="h-3.5 w-3.5" /> : <VolumeX className="h-3.5 w-3.5 opacity-60" />}
                </button>

                {onReport && (
                  <button
                    type="button"
                    onClick={onReport}
                    title={t('إبلاغ عن محتوى', 'Report content')}
                    className="ios-glass-subtle flex h-9 w-9 cursor-pointer items-center justify-center rounded-full opacity-65 hover:opacity-100"
                  >
                    <Flag className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </>
          }
        />
      )}

      {/* Interactive Games Modal */}
      {showGames && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/65 p-4 backdrop-blur-md"
          onClick={() => setShowGames(false)}
        >
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-2xl">
            <InteractiveGamesHub
              games={games}
              memories={draft.memories}
              accent={preset.accent}
              onTriggerSurprise={triggerExtraSurprise}
              onInteraction={onInteraction}
              onClose={() => setShowGames(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
