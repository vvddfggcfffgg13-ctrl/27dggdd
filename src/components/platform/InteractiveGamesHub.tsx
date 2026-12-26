import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  Gift,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  Layers,
  PartyPopper,
  RotateCw,
  Sparkles,
  X,
} from 'lucide-react';
import { usePreferences } from '../../contexts/PreferencesContext';
import type { GamesConfig, MemoryDraft } from '../../types/platform';
import { EmojiText } from '../ui/UnifiedEmoji';

interface InteractiveGamesHubProps {
  games: GamesConfig;
  memories?: MemoryDraft[];
  accent?: string;
  onTriggerSurprise: () => void;
  onInteraction?: () => void;
  onClose?: () => void;
}

type GameTab = 'layers' | 'wheel' | 'secret' | 'memory' | 'quiz';

export function InteractiveGamesHub({
  games,
  memories = [],
  accent = '#f0c869',
  onTriggerSurprise,
  onInteraction,
  onClose,
}: InteractiveGamesHubProps) {
  const { t, isArabic } = usePreferences();
  const [activeTab, setActiveTab] = useState<GameTab>('layers');

  // 1. Surprise Box Layers
  const layers = games.surpriseLayers.length > 0 ? games.surpriseLayers : ['✨'];
  const [openedLayers, setOpenedLayers] = useState(0);

  // 2. Spin the Wheel
  const prizes = games.wheelPrizes.length >= 2 ? games.wheelPrizes : ['🎁', '✨'];
  const [wheelAngle, setWheelAngle] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [wheelResult, setWheelResult] = useState<string | null>(null);

  // 3. Reveal Secret Message
  const [revealPercent, setRevealPercent] = useState(0);
  const secretRevealed = revealPercent >= 100;

  // 4. Memory Flip Cards
  const cardPairs = useMemo(() => {
    const source =
      memories.length > 0
        ? memories.slice(0, 4).map((m) => ({ key: m.id, label: m.title, imageUrl: m.imageUrl }))
        : [
            { key: 'a', label: t('لحظة فرح', 'Joyful'), imageUrl: '' },
            { key: 'b', label: t('ذكرى دافئة', 'Warm'), imageUrl: '' },
            { key: 'c', label: t('ضحكة صافية', 'Laughter'), imageUrl: '' },
            { key: 'd', label: t('بداية جميلة', 'Beginning'), imageUrl: '' },
          ];
    return [...source, ...source].map((item, idx) => ({
      ...item,
      uid: `${item.key}-${idx}`,
    })).sort((a, b) => ((a.uid.charCodeAt(0) * 31 + a.uid.length) % 17) - ((b.uid.charCodeAt(0) * 31 + b.uid.length) % 17));
  }, [memories, t]);

  const [flipped, setFlipped] = useState<string[]>([]);
  const [matched, setMatched] = useState<string[]>([]);

  // 5. Personal Quiz
  const questions = games.quizQuestions;
  const [qIdx, setQIdx] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const handleOpenLayer = () => {
    if (openedLayers < layers.length) {
      setOpenedLayers((n) => n + 1);
      onInteraction?.();
      onTriggerSurprise();
    }
  };

  const handleSpinWheel = () => {
    if (spinning) return;
    setSpinning(true);
    setWheelResult(null);
    const winnerIndex = Math.floor(Math.random() * prizes.length);
    const slice = 360 / prizes.length;
    const extraTurns = 360 * 5;
    const targetRotation = wheelAngle + extraTurns + (360 - winnerIndex * slice - slice / 2);
    setWheelAngle(targetRotation);
    onInteraction?.();

    window.setTimeout(() => {
      setSpinning(false);
      setWheelResult(prizes[winnerIndex]);
      onTriggerSurprise();
    }, 3200);
  };

  const handleFlipCard = (uid: string, key: string) => {
    if (flipped.includes(uid) || matched.includes(key) || flipped.length >= 2) return;
    const next = [...flipped, uid];
    setFlipped(next);
    onInteraction?.();

    if (next.length === 2) {
      const first = cardPairs.find((c) => c.uid === next[0]);
      if (first && first.key === key) {
        setMatched((m) => [...m, key]);
        setFlipped([]);
        onTriggerSurprise();
      } else {
        window.setTimeout(() => setFlipped([]), 650);
      }
    }
  };

  const handleAnswer = (optIdx: number) => {
    if (selectedOpt !== null) return;
    setSelectedOpt(optIdx);
    const current = questions[qIdx];
    if (current && optIdx === current.correctIndex) {
      setScore((s) => s + 1);
      onTriggerSurprise();
    }
    onInteraction?.();
  };

  const tabs: { id: GameTab; label: string; icon: typeof Gift }[] = [
    { id: 'layers', label: t('طبقات الهدية', 'Layers'), icon: Layers },
    { id: 'wheel', label: t('عجلة الحظ', 'Spin Wheel'), icon: RotateCw },
    { id: 'secret', label: t('اكشف الرسالة', 'Reveal'), icon: Eye },
    { id: 'memory', label: t('بطاقات الذكريات', 'Memory'), icon: ImageIcon },
    { id: 'quiz', label: t('اختبارنا', 'Quiz'), icon: HelpCircle },
  ];

  const wheelGradient = prizes
    .map((_, i) => {
      const start = (i / prizes.length) * 100;
      const end = ((i + 1) / prizes.length) * 100;
      const palette = ['#2a3556', '#3d2a4e', '#4c381b', '#1b3d46', '#462638', '#23324f'];
      return `${palette[i % palette.length]} ${start}% ${end}%`;
    })
    .join(', ');

  return (
    <div className="ios-glass w-full max-w-2xl rounded-[28px] p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-xl"
            style={{ backgroundColor: `${accent}24`, color: accent }}
          >
            <PartyPopper className="h-4.5 w-4.5" />
          </div>
          <div>
            <h3 className="text-base font-semibold">
              {t('الألعاب والمفاجآت التفاعلية', 'Interactive Surprises')}
            </h3>
            <p className="text-xs opacity-65">
              {t('استمتع بكل لعبة واكشف المزيد من المفاجآت', 'Play each mini-game to unlock more moments')}
            </p>
          </div>
        </div>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label={t('إغلاق', 'Close')}
            className="ios-glass-subtle flex h-8 w-8 cursor-pointer items-center justify-center rounded-full opacity-80 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Tabs */}
      <div className="mb-5 flex gap-1.5 overflow-x-auto pb-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium transition-all ${
                active
                  ? 'bg-gradient-to-b from-[#f4d78f] to-[#d9aa4d] text-[#171206] shadow'
                  : 'ios-glass-subtle opacity-75 hover:opacity-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Game 1: Gift Layers */}
      {activeTab === 'layers' && (
        <div className="space-y-4">
          <div className="space-y-2.5">
            {layers.map((text, idx) => {
              const unlocked = idx < openedLayers;
              return (
                <div
                  key={idx}
                  className={`rounded-2xl border p-4 text-sm transition-all duration-500 ${
                    unlocked
                      ? 'border-[#f0c869]/40 bg-[#f0c869]/10'
                      : 'border-white/10 bg-white/[0.03]'
                  }`}
                >
                  <div className="mb-1 flex items-center justify-between text-[11px] opacity-65">
                    <span>
                      {t(`الطبقة ${idx + 1}`, `Layer ${idx + 1}`)}
                    </span>
                    {unlocked ? <CheckCircle2 className="h-3.5 w-3.5 text-[#f0c869]" /> : <Gift className="h-3.5 w-3.5" />}
                  </div>
                  {unlocked ? (
                    <p className="leading-relaxed">{text}</p>
                  ) : (
                    <p className="select-none blur-[5px] opacity-40">
                      {t('اضغط لفتح هذه الطبقة وكشف المفاجأة بداخلها', 'Tap to unwrap this layer and reveal the surprise')}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {openedLayers < layers.length ? (
              <button
                type="button"
                onClick={handleOpenLayer}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-b from-[#f5d88e] to-[#d9aa4d] px-6 text-sm font-semibold text-[#181207] shadow-lg"
              >
                <Gift className="h-4 w-4" />
                <span>
                  {t(`افتح الطبقة ${openedLayers + 1}`, `Unwrap Layer ${openedLayers + 1}`)}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  onTriggerSurprise();
                  onInteraction?.();
                }}
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-b from-[#f5d88e] to-[#d9aa4d] px-6 text-sm font-semibold text-[#181207]"
              >
                <Sparkles className="h-4 w-4" />
                <span>{t('مفاجأة إضافية!', 'Extra Surprise!')}</span>
              </button>
            )}
            <span className="text-xs opacity-60">
              {openedLayers} / {layers.length}
            </span>
          </div>
        </div>
      )}

      {/* Game 2: Spin Wheel */}
      {activeTab === 'wheel' && (
        <div className="flex flex-col items-center gap-4 py-2">
          <div className="relative h-56 w-56 sm:h-64 sm:w-64">
            {/* Pointer */}
            <div
              className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-2 h-0 w-0 border-l-[10px] border-r-[10px] border-t-[18px] border-l-transparent border-r-transparent"
              style={{ borderTopColor: accent }}
            />
            <div
              className="relative h-full w-full rounded-full border-4 shadow-[0_12px_40px_rgba(0,0,0,0.45)] transition-transform duration-[3200ms] ease-[cubic-bezier(0.18,0.89,0.22,1)]"
              style={{
                borderColor: `${accent}aa`,
                background: `conic-gradient(${wheelGradient})`,
                transform: `rotate(${wheelAngle}deg)`,
              }}
            >
              {prizes.map((prize, idx) => {
                const angle = (idx + 0.5) * (360 / prizes.length);
                return (
                  <div
                    key={idx}
                    className="absolute left-1/2 top-1/2 origin-left text-[10px] font-medium text-white/95 sm:text-[11px]"
                    style={{
                      transform: `rotate(${angle - 90}deg) translateX(28px)`,
                      maxWidth: '78px',
                    }}
                  >
                    <span className="block truncate">{prize}</span>
                  </div>
                );
              })}
              <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/25 bg-[#0a0f1e] shadow">
                <Sparkles className="h-4 w-4 text-[#f0c869]" />
              </div>
            </div>
          </div>

          <button
            type="button"
            disabled={spinning}
            onClick={handleSpinWheel}
            className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-b from-[#f5d88e] to-[#d9aa4d] px-7 text-sm font-semibold text-[#181207] disabled:opacity-60"
          >
            <RotateCw className={`h-4 w-4 ${spinning ? 'animate-spin' : ''}`} />
            <span>{spinning ? t('جاري الدوران...', 'Spinning...') : t('أدر العجلة', 'Spin the Wheel')}</span>
          </button>

          {wheelResult && (
            <div className="rounded-2xl border border-[#f0c869]/40 bg-[#f0c869]/12 px-5 py-3 text-center text-sm font-medium">
              {t('نتيجتك:', 'Your Surprise:')} {wheelResult}
            </div>
          )}
        </div>
      )}

      {/* Game 3: Reveal Secret Message */}
      {activeTab === 'secret' && (
        <div className="space-y-4">
          <div className="relative overflow-hidden rounded-2xl border border-white/15 bg-white/[0.04] p-6 text-center">
            <p
              className="text-base leading-relaxed transition-all duration-300 sm:text-lg"
              style={{
                filter: `blur(${Math.max(0, 12 - revealPercent * 0.12)}px)`,
                opacity: Math.max(0.25, revealPercent / 100),
              }}
            >
              {games.secretMessage}
            </p>
            {!secretRevealed && (
              <p className="mt-3 text-xs opacity-65">
                {t('حرّك المؤشر أو اضغط لكشف الرسالة السرية', 'Slide or tap to uncover the secret message')}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={revealPercent}
              onChange={(e) => {
                const v = Number(e.target.value);
                setRevealPercent(v);
                if (v === 100 && revealPercent < 100) {
                  onInteraction?.();
                  onTriggerSurprise();
                }
              }}
              aria-label={t('كشف الرسالة', 'Reveal message')}
              className="h-2 flex-1 cursor-pointer accent-[#f0c869]"
            />
            <button
              type="button"
              onClick={() => {
                setRevealPercent(100);
                onInteraction?.();
                onTriggerSurprise();
              }}
              className="ios-glass-subtle inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium"
            >
              {secretRevealed && <Sparkles className="h-3.5 w-3.5 text-[#e5c57a]" />}
              <span>{secretRevealed ? t('مكشوفة', 'Revealed') : t('اكشف الآن', 'Reveal All')}</span>
            </button>
          </div>
        </div>
      )}

      {/* Game 4: Memory Flip Cards */}
      {activeTab === 'memory' && (
        <div className="space-y-4">
          <div className="grid grid-cols-4 gap-2.5">
            {cardPairs.map((card) => {
              const isOpen = flipped.includes(card.uid) || matched.includes(card.key);
              return (
                <button
                  key={card.uid}
                  type="button"
                  onClick={() => handleFlipCard(card.uid, card.key)}
                  className={`flex h-20 cursor-pointer flex-col items-center justify-center rounded-2xl border p-2 text-center text-[11px] font-medium transition-all duration-300 sm:h-24 ${
                    isOpen
                      ? 'border-[#f0c869]/50 bg-[#f0c869]/15'
                      : 'border-white/12 bg-white/[0.04] hover:border-white/25'
                  }`}
                >
                  {isOpen ? (
                    card.imageUrl ? (
                      <img
                        src={card.imageUrl}
                        alt={card.label}
                        className="h-full w-full rounded-xl object-cover"
                        loading="lazy"
                      />
                    ) : (
                      <span className="line-clamp-2"><EmojiText text={card.label} /></span>
                    )
                  ) : (
                    <Sparkles className="h-5 w-5 opacity-45" />
                  )}
                </button>
              );
            })}
          </div>
          {matched.length === cardPairs.length / 2 && (
            <div className="flex items-center justify-between rounded-2xl border border-emerald-400/35 bg-emerald-500/12 px-4 py-3 text-xs font-medium text-emerald-200">
              <span className="inline-flex items-center gap-1.5">
                <PartyPopper className="h-4 w-4 shrink-0" />
                <span>{t('أحسنت! طابقت جميع بطاقات الذكريات', 'Amazing! All memory pairs matched!')}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setMatched([]);
                  setFlipped([]);
                }}
                className="cursor-pointer underline"
              >
                {t('إعادة اللعب', 'Replay')}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Game 5: Personal Quiz */}
      {activeTab === 'quiz' && (
        <div className="space-y-4">
          {questions.length === 0 ? (
            <p className="py-6 text-center text-sm opacity-65">
              {t('لم تتم إضافة أسئلة لهذه الهدية بعد.', 'No quiz questions added yet.')}
            </p>
          ) : quizDone ? (
            <div className="rounded-2xl border border-[#f0c869]/35 bg-[#f0c869]/10 p-6 text-center">
              <p className="text-lg font-semibold">
                {t('نتيجتك:', 'Your Score:')} {score} / {questions.length}
              </p>
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs opacity-75">
                <Heart className="h-3.5 w-3.5 text-[#e5c57a]" />
                <span>{t('كل إجابة هنا تصنع ابتسامة جميلة', 'Every answer brings a smile.')}</span>
              </p>
              <button
                type="button"
                onClick={() => {
                  setQIdx(0);
                  setSelectedOpt(null);
                  setScore(0);
                  setQuizDone(false);
                }}
                className="ios-glass-subtle mt-4 cursor-pointer rounded-full px-5 py-2 text-xs font-medium"
              >
                {t('إعادة الاختبار', 'Try Again')}
              </button>
            </div>
          ) : (
            (() => {
              const q = questions[qIdx];
              return (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs opacity-60">
                    <span>
                      {t(`سؤال ${qIdx + 1} من ${questions.length}`, `Question ${qIdx + 1} of ${questions.length}`)}
                    </span>
                    <span dir={isArabic ? 'rtl' : 'ltr'}>{t('النقاط:', 'Score:')} {score}</span>
                  </div>
                  <p className="text-base font-medium">{q.question}</p>
                  <div className="space-y-2">
                    {q.options.map((opt, idx) => {
                      const chosen = selectedOpt === idx;
                      const isCorrect = idx === q.correctIndex;
                      let stateCls = 'border-white/12 bg-white/[0.04] hover:border-white/25';
                      if (selectedOpt !== null) {
                        if (isCorrect) stateCls = 'border-emerald-400/50 bg-emerald-500/15';
                        else if (chosen) stateCls = 'border-rose-400/50 bg-rose-500/15';
                      }
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => handleAnswer(idx)}
                          className={`w-full cursor-pointer rounded-2xl border px-4 py-3 text-start text-sm transition ${stateCls}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {selectedOpt !== null && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedOpt(null);
                        if (qIdx + 1 >= questions.length) setQuizDone(true);
                        else setQIdx((n) => n + 1);
                      }}
                      className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-gradient-to-b from-[#f5d88e] to-[#d9aa4d] px-5 text-xs font-semibold text-[#181207]"
                    >
                      {qIdx + 1 >= questions.length ? t('عرض النتيجة', 'See Score') : t('السؤال التالي', 'Next Question')}
                    </button>
                  )}
                </div>
              );
            })()
          )}
        </div>
      )}
    </div>
  );
}
