import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Dices,
  Eye,
  Filter,
  Gift,
  Globe,
  LayoutDashboard,
  Lightbulb,
  Moon,
  Plus,
  Search,
  Sparkles,
  Sun,
  Timer,
  Trees,
  User,
  Wand2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import {
  DISCOVER_IDEAS,
  OCCASIONS,
  getOccasionById,
  getUpcomingOccasions,
  type OccasionId,
} from '../../data/occasions';
import { listMyGreetings } from '../../lib/greetingsService';
import { isGiftTreeMeta } from '../../types/giftTree';
import {
  TEMPLATE_LIST,
  type GreetingMeta,
  type TemplateId,
} from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { UnifiedEmoji } from '../ui/UnifiedEmoji';
import { MiniGiftTreeIllustration } from './GiftTreeScene';
import { SiteFooter } from './SiteFooter';

interface PlatformHomeProps {
  onCreateNew: (templateId?: TemplateId, occasionId?: OccasionId) => void;
  onCreateTree?: () => void;
  onExploreDemo: () => void;
  onOpenDashboard: () => void;
  onOpenAccount: () => void;
  onOpenAbout?: () => void;
  onOpenLogin: () => void;
  onEditGreeting?: (id: string) => void;
  onEditTree?: (id: string) => void;
  onOpenAdmin?: () => void;
}

export function PlatformHome({
  onCreateNew,
  onCreateTree,
  onExploreDemo,
  onOpenDashboard,
  onOpenAccount,
  onOpenAbout,
  onOpenLogin,
  onEditGreeting,
  onEditTree,
}: PlatformHomeProps) {
  const { user, profile } = useAuth();
  const { lang, isArabic, theme, toggleLanguage, toggleTheme, t } = usePreferences();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOccasion, setSelectedOccasion] = useState<OccasionId | 'all'>('all');
  const [selectedLayout, setSelectedLayout] = useState<string>('all');
  const [myGifts, setMyGifts] = useState<GreetingMeta[]>([]);

  useEffect(() => {
    if (!user) {
      setMyGifts([]);
      return;
    }
    let cancelled = false;
    listMyGreetings()
      .then((rows) => {
        if (!cancelled) setMyGifts(rows.filter((r) => !r.archived).slice(0, 4));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user]);

  const upcomingOccasions = useMemo(() => getUpcomingOccasions(4), []);

  const filteredTemplates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return TEMPLATE_LIST.filter((tpl) => {
      if (selectedOccasion !== 'all' && tpl.defaultOccasion !== selectedOccasion) {
        return false;
      }
      if (selectedLayout !== 'all' && tpl.layoutKind !== selectedLayout) {
        return false;
      }
      if (!q) return true;
      return (
        tpl.name.toLowerCase().includes(q) ||
        tpl.nameEn.toLowerCase().includes(q) ||
        tpl.description.toLowerCase().includes(q) ||
        tpl.descriptionEn.toLowerCase().includes(q) ||
        tpl.layoutKind.toLowerCase().includes(q)
      );
    });
  }, [searchQuery, selectedOccasion, selectedLayout]);

  const popularTemplates = useMemo(
    () => TEMPLATE_LIST.filter((tpl) => tpl.popular).slice(0, 4),
    []
  );

  const displayName = profile?.displayName || user?.displayName || user?.email?.split('@')[0] || '';
  const DirArrow = isArabic ? ArrowLeft : ArrowRight;

  return (
    <div className="moments-page relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      {theme === 'dark' && <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="blue" />}

      {/* Top Navigation */}
      <header className="moments-header sticky top-0 z-30 border-b border-white/[0.07] bg-[#040710]/72 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e5c57a]/35 bg-[#e5c57a]/15 text-[#e5c57a]">
              <Gift className="h-4.5 w-4.5" />
            </div>
            <div>
              <span className="font-display-en block text-sm font-semibold tracking-[0.22em]">
                MOMENTS
              </span>
              <span className="hidden text-[10px] opacity-60 sm:block">
                {t('كل لحظة تستحق ما يميزها', 'Every Moment Deserves Something Special.')}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Language Switcher */}
            <button
              type="button"
              onClick={toggleLanguage}
              title={t('التبديل للإنجليزية', 'Switch to Arabic')}
              className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium opacity-85 hover:opacity-100"
            >
              <Globe className="h-3.5 w-3.5 text-[#e5c57a]" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            {/* Theme Switcher */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t('تبديل المظهر', 'Toggle theme')}
              className="ios-glass-subtle flex h-9 w-9 cursor-pointer items-center justify-center rounded-full opacity-85 hover:opacity-100"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-[#e5c57a]" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            {user ? (
              <>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium whitespace-nowrap"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-[#e5c57a]" />
                  <span className="hidden sm:inline">{t('لحظاتي', 'My Moments')}</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap"
                >
                  <User className="h-3.5 w-3.5 text-[#e5c57a]" />
                  <span className="hidden sm:inline max-w-[100px] truncate">{displayName}</span>
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-4 text-xs font-medium text-[#e5c57a] whitespace-nowrap"
              >
                <User className="h-3.5 w-3.5" />
                <span>{t('تسجيل الدخول', 'Sign In')}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-14">
        {/* Cinematic Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e5c57a]/30 bg-[#e5c57a]/10 px-4 py-1.5 text-xs text-[#e5c57a]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {user && displayName
                ? t(`أهلاً بعودتك، ${displayName}`, `Welcome back, ${displayName}`)
                : t('منصة الهدايا الرقمية والمناسبات طوال العام', 'Year-Round Digital Gifts & Celebrations')}
            </span>
          </div>

          <h1 className="text-balance text-3xl font-bold leading-[1.22] tracking-tight sm:text-5xl lg:text-[54px]">
            {t('اصنع هدية رقمية تفاعلية', 'Craft a Digital Gift')}
            <br />
            <span className="text-gold-gradient">
              {t('تُفتح في اللحظة المثالية', 'Unwrapped at the Perfect Moment')}
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm font-light leading-relaxed opacity-75 sm:text-base">
            {t(
              'أعياد الميلاد، التخرج، الحب، الأعياد، الامتنان، أو مفاجأة بلا مناسبة — صمّم صندوق هدية ثلاثي الأبعاد أو شجرة هدايا تفاعلية مع صور وموسيقى وموعد فتح موثّق.',
              'Birthdays, graduations, love, holidays, gratitude, or just because — build a 3D interactive gift or a personalized Gift Tree with photos, music, and scheduled unlock.'
            )}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <GlassButton variant="primary" size="lg" onClick={() => onCreateNew()}>
              <Plus className="h-4.5 w-4.5" />
              <span>{t('أنشئ لحظتك', 'Create a Moment')}</span>
            </GlassButton>
            {onCreateTree && (
              <GlassButton variant="secondary" size="lg" onClick={onCreateTree}>
                <Trees className="h-4.5 w-4.5 text-[#e5c57a]" />
                <span>{t('أنشئ شجرة هدايا', 'Create Gift Tree')}</span>
              </GlassButton>
            )}
          </div>

          <button
            type="button"
            onClick={onExploreDemo}
            className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium opacity-70 transition hover:text-[#e5c57a] hover:opacity-100"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t('استكشف التجربة السينمائية الحية', 'Preview the live cinematic experience')}</span>
          </button>
        </section>

        {/* Interactive Gift Tree Spotlight */}
        {onCreateTree && (
          <section className="mt-14">
            <GlassCard className="overflow-hidden p-6 sm:p-8">
              <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto]">
                <div className="space-y-4 text-center md:text-start">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-[#e5c57a]/35 bg-[#e5c57a]/12 px-3 py-1 text-[11px] font-medium text-[#e5c57a]">
                    <Trees className="h-3.5 w-3.5" />
                    <span>{t('ميزة جديدة · تفاعلية بالكامل', 'New · Fully Interactive')}</span>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {t('شجرة الهدايا التفاعلية', 'Interactive Gift Tree')}
                  </h2>
                  <p className="max-w-xl text-sm font-light leading-relaxed opacity-78">
                    {t(
                      'صمّم شجرة فاخرة واختر إضاءتها وزينتها وخلفيتها، وأضف حتى 12 صندوق هدية ملوّن يحتوي كل منها على رسالة وصورة خاصة تُفتح بالكونفيتي والموسيقى.',
                      'Style a luminous tree with custom ornaments and lighting, then arrange up to 12 gift boxes beneath it — each unwrapping with confetti, messages, photos, and optional music.'
                    )}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1 md:justify-start">
                    <GlassButton variant="primary" size="md" onClick={onCreateTree}>
                      <Trees className="h-4 w-4" />
                      <span>{t('ابدأ شجرتك الآن', 'Build Your Tree')}</span>
                    </GlassButton>
                    <span className="text-xs opacity-60">
                      {t('5 أنماط · 5 خلفيات · QR ومشاركة فورية', '5 Styles · 5 Backdrops · Instant QR Share')}
                    </span>
                  </div>
                </div>

                <div className="relative mx-auto flex h-56 w-56 items-center justify-center rounded-[28px] border border-white/12 bg-[radial-gradient(circle_at_50%_28%,#1d2f5e_0%,#0a1228_58%,#050912_100%)] p-3 shadow-2xl">
                  <MiniGiftTreeIllustration
                    styleId="royal_pine"
                    ornamentSetId="champagne_gold"
                    className="h-48 w-auto drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]"
                  />
                </div>
              </div>
            </GlassCard>
          </section>
        )}

        {/* Interactive Experiences Quick Strip */}
        <section className="mt-10">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              {
                icon: Trees,
                title: t('شجرة الهدايا', 'Gift Tree'),
                desc: t('حتى 12 صندوقاً تفاعلياً', 'Up to 12 interactive boxes'),
                action: () => (onCreateTree ? onCreateTree() : onCreateNew()),
              },
              {
                icon: Gift,
                title: t('صندوق ثلاثي الأبعاد', '3D Gift Box'),
                desc: t('فتح سينمائي ومؤثرات', 'Cinematic unwrapping'),
                action: () => onCreateNew('midnight_luxury'),
              },
              {
                icon: Dices,
                title: t('ألعاب ومفاجآت', 'Mini-Games'),
                desc: t('عجلة حظ وأسئلة ورسالة سرية', 'Spin wheel, quiz & secret note'),
                action: () => onCreateNew('golden_celebration'),
              },
              {
                icon: Timer,
                title: t('فتح مجدول بالوقت', 'Scheduled Unlock'),
                desc: t('عدّ تنازلي موثّق بالخادم', 'Server-verified countdown'),
                action: () => onCreateNew(),
              },
            ].map((exp) => {
              const Icon = exp.icon;
              return (
                <button
                  key={exp.title}
                  type="button"
                  onClick={exp.action}
                  className="ios-glass-subtle group flex cursor-pointer flex-col items-start gap-2 rounded-2xl p-4 text-start transition hover:-translate-y-0.5 hover:border-[#e5c57a]/45"
                >
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#e5c57a]/14 text-[#e5c57a]">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <span className="text-sm font-semibold">{exp.title}</span>
                  <span className="text-[11px] opacity-65">{exp.desc}</span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Live Search & Filters */}
        <section className="mt-14">
          <GlassCard className="p-4 sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('ابحث عن قالب، فكرة، أو نمط هدية...', 'Search templates, ideas, or gift styles...')}
                  className="editor-input ps-10"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="inline-flex items-center gap-1.5 text-xs opacity-65">
                  <Filter className="h-3.5 w-3.5 text-[#e5c57a]" />
                </div>
                <select
                  value={selectedOccasion}
                  onChange={(e) => setSelectedOccasion(e.target.value as OccasionId | 'all')}
                  aria-label={t('تصفية حسب المناسبة', 'Filter by occasion')}
                  className="editor-input w-auto min-w-[140px]"
                >
                  <option value="all">{t('كل المناسبات', 'All Occasions')}</option>
                  {OCCASIONS.map((occ) => (
                    <option key={occ.id} value={occ.id}>
                      {occ.emoji} {isArabic ? occ.labelAr : occ.labelEn}
                    </option>
                  ))}
                </select>
                <select
                  value={selectedLayout}
                  onChange={(e) => setSelectedLayout(e.target.value)}
                  aria-label={t('تصفية حسب النوع', 'Filter by layout')}
                  className="editor-input w-auto min-w-[130px]"
                >
                  <option value="all">{t('كل الأنماط', 'All Styles')}</option>
                  <option value="cinematic">{t('سينمائي', 'Cinematic')}</option>
                  <option value="interactive">{t('تفاعلي وألعاب', 'Interactive')}</option>
                  <option value="album">{t('ألبوم ذكريات', 'Memory Album')}</option>
                  <option value="celebration">{t('احتفالي', 'Celebration')}</option>
                  <option value="editorial">{t('تحريري راقٍ', 'Editorial')}</option>
                  <option value="story">{t('قصة وفصول', 'Story')}</option>
                </select>
              </div>
            </div>
          </GlassCard>
        </section>

        {/* Upcoming Dynamic Occasions */}
        <section className="mt-14">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[#e5c57a]" />
              <h2 className="text-lg font-semibold sm:text-xl">
                {t('المناسبات القادمة', 'Upcoming Occasions')}
              </h2>
            </div>
            <span className="text-xs opacity-60">
              {t('مُحدّثة تلقائياً حسب التاريخ الحالي', 'Dynamically updated year-round')}
            </span>
          </div>
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {upcomingOccasions.map((occ) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => onCreateNew(occ.recommendedTemplateId, occ.id)}
                className="ios-glass group flex cursor-pointer flex-col items-start rounded-[24px] p-5 text-start transition-transform hover:-translate-y-1"
              >
                <div className="flex w-full items-center justify-between">
                  <UnifiedEmoji emoji={occ.emoji} className="text-2xl" />
                  <span className="rounded-full border border-[#e5c57a]/30 bg-[#e5c57a]/10 px-2.5 py-0.5 text-[11px] font-medium text-[#e5c57a]">
                    {occ.daysUntil === 0
                      ? t('اليوم!', 'Today!')
                      : t(`بعد ${occ.daysUntil} يوم`, `In ${occ.daysUntil}d`)}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold">
                  {isArabic ? occ.labelAr : occ.labelEn}
                </h3>
                <p className="mt-1 text-xs opacity-65">
                  {isArabic ? occ.defaultTitleAr : occ.defaultTitleEn}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-medium text-[#e5c57a]">
                  <span>{t('ابدأ الهدية', 'Start gift')}</span>
                  <DirArrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Occasion Categories (All 15 + Custom) */}
        <section className="mt-14">
          <h2 className="mb-4 text-lg font-semibold sm:text-xl">
            {t('تصنيفات المناسبات', 'Browse Occasions')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {OCCASIONS.map((occ) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => onCreateNew(occ.recommendedTemplateId, occ.id)}
                className="ios-glass-subtle inline-flex cursor-pointer items-center gap-2 rounded-full px-4 py-2 text-xs font-medium transition hover:border-[#e5c57a]/45"
              >
                <UnifiedEmoji emoji={occ.emoji} className="text-sm" />
                <span>{isArabic ? occ.labelAr : occ.labelEn}</span>
              </button>
            ))}
          </div>
        </section>

        {/* User's Recent Moments (when signed in) */}
        {user && myGifts.length > 0 && (
          <section className="mt-14">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold sm:text-xl">
                {t('هداياك الأخيرة', 'Your Recent Moments')}
              </h2>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="cursor-pointer text-xs font-medium text-[#e5c57a] hover:underline"
              >
                {t('عرض الكل في لحظاتي', 'View all in My Moments')}
              </button>
            </div>
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {myGifts.map((gift) => {
                const occ = getOccasionById(gift.occasionId);
                const isTree = isGiftTreeMeta(gift);
                return (
                  <button
                    key={gift.id}
                    type="button"
                    onClick={() =>
                      isTree && onEditTree
                        ? onEditTree(gift.id)
                        : onEditGreeting
                          ? onEditGreeting(gift.id)
                          : onOpenDashboard()
                    }
                    className="ios-glass flex cursor-pointer flex-col items-start rounded-[22px] p-4 text-start transition hover:border-[#e5c57a]/40"
                  >
                    <div className="flex w-full items-center justify-between text-xs opacity-65">
                      <span className="inline-flex items-center gap-1">
                        {isTree ? (
                          <>
                            <Trees className="h-3.5 w-3.5 text-[#e5c57a]" />
                            <span>{t('شجرة هدايا', 'Gift Tree')}</span>
                          </>
                        ) : (
                          <span className="inline-flex items-center gap-1.5">
                            {occ?.emoji ? (
                              <UnifiedEmoji emoji={occ.emoji} className="text-sm" />
                            ) : (
                              <Gift className="h-3.5 w-3.5 text-[#e5c57a]" />
                            )}
                            <span>{isArabic ? occ?.labelAr : occ?.labelEn}</span>
                          </span>
                        )}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Eye className="h-3 w-3" />
                        {gift.viewsCount}
                      </span>
                    </div>
                    <h3 className="mt-2 line-clamp-1 text-sm font-semibold">{gift.title}</h3>
                    <p className="mt-0.5 text-xs opacity-60">
                      {gift.recipientName
                        ? isTree
                          ? t(`باسم: ${gift.recipientName}`, `For: ${gift.recipientName}`)
                          : t(`إلى: ${gift.recipientName}`, `To: ${gift.recipientName}`)
                        : gift.status}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Featured / Filtered Templates (10 distinct designs) */}
        <section id="templates" className="mt-16">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold sm:text-2xl">
                {t('مكتبة القوالب التفاعلية', 'Interactive Gift Templates')}
              </h2>
              <p className="mt-1 text-xs opacity-65 sm:text-sm">
                {t(
                  `${filteredTemplates.length} قالب مختلف التصميم والحركة وطريقة الفتح`,
                  `${filteredTemplates.length} distinct templates with unique opening animations`
                )}
              </p>
            </div>
            {(searchQuery || selectedOccasion !== 'all' || selectedLayout !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedOccasion('all');
                  setSelectedLayout('all');
                }}
                className="cursor-pointer text-xs font-medium text-[#e5c57a] underline"
              >
                {t('إعادة ضبط الفلاتر', 'Reset filters')}
              </button>
            )}
          </div>

          {filteredTemplates.length === 0 ? (
            <GlassCard className="p-10 text-center">
              <p className="text-sm opacity-75">
                {t('لا توجد قوالب مطابقة لبحثك حالياً.', 'No templates match your current filter.')}
              </p>
            </GlassCard>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredTemplates.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => onCreateNew(tpl.id, tpl.defaultOccasion)}
                  className="ios-glass group flex cursor-pointer flex-col overflow-hidden rounded-[26px] p-2.5 text-start transition-transform hover:-translate-y-1"
                >
                  <div
                    className="relative flex h-36 flex-col justify-between rounded-[20px] p-4"
                    style={{ background: tpl.previewGradient }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="rounded-full border px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider"
                        style={{
                          borderColor: `${tpl.accent}45`,
                          color: tpl.accent,
                          backgroundColor: `${tpl.accent}18`,
                        }}
                      >
                        {tpl.layoutKind}
                      </span>
                      {tpl.popular && (
                        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] text-white backdrop-blur">
                          {t('الأكثر استخداماً', 'Popular')}
                        </span>
                      )}
                    </div>
                    <div>
                      <p className="text-lg font-semibold" style={{ color: tpl.textPrimary }}>
                        {isArabic ? tpl.name : tpl.nameEn}
                      </p>
                      <p className="text-[11px]" style={{ color: tpl.accent }}>
                        {tpl.openingStyle === 'gift_box_3d'
                          ? t('صندوق ثلاثي الأبعاد', '3D Gift Box')
                          : tpl.openingStyle === 'polaroid_stack'
                            ? t('حزمة بولارويد', 'Polaroid Stack')
                            : tpl.openingStyle === 'curtain'
                              ? t('ستار سينمائي', 'Cinematic Curtain')
                              : tpl.openingStyle === 'starlight'
                                ? t('إضاءة النجوم', 'Starlight Reveal')
                                : t('ظرف تفاعلي', 'Interactive Envelope')}
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col justify-between p-3">
                    <p className="text-xs leading-relaxed opacity-75">
                      {isArabic ? tpl.description : tpl.descriptionEn}
                    </p>
                    <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-[#e5c57a]">
                      <span>{t('استخدم هذا القالب', 'Use template')}</span>
                      <DirArrow className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Most Popular Highlight */}
        <section className="mt-16">
          <h2 className="mb-4 text-lg font-semibold sm:text-xl">
            {t('الأكثر استخداماً', 'Most Loved Templates')}
          </h2>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {popularTemplates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => onCreateNew(tpl.id, tpl.defaultOccasion)}
                className="ios-glass-subtle cursor-pointer rounded-2xl p-4 text-start transition hover:border-[#e5c57a]/40"
              >
                <span className="block text-sm font-semibold">
                  {isArabic ? tpl.name : tpl.nameEn}
                </span>
                <span className="mt-1 block text-[11px] opacity-60">
                  {tpl.layoutKind}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Discover Ideas */}
        <section className="mt-16">
          <div className="mb-5 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-[#e5c57a]" />
            <h2 className="text-lg font-semibold sm:text-xl">
              {t('اكتشف أفكاراً جديدة', 'Discover Gift Ideas')}
            </h2>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {DISCOVER_IDEAS.map((idea) => (
              <GlassCard key={idea.id} className="flex flex-col justify-between p-5">
                <div>
                  <UnifiedEmoji emoji={idea.emoji} className="text-2xl" />
                  <h3 className="mt-3 text-base font-semibold">
                    {isArabic ? idea.titleAr : idea.titleEn}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed opacity-72">
                    {isArabic ? idea.descAr : idea.descEn}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onCreateNew(idea.templateId, idea.occasionId)}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-[#e5c57a]"
                >
                  <Wand2 className="h-3.5 w-3.5" />
                  <span>{t('جرّب هذه الفكرة', 'Try this idea')}</span>
                </button>
              </GlassCard>
            ))}
          </div>
        </section>

        {/* How It Works */}
        <section className="mt-16">
          <h2 className="mb-5 text-center text-xl font-semibold sm:text-2xl">
            {t('كيف تعمل منصة MOMENTS؟', 'How MOMENTS Works')}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                num: '01',
                title: t('اختر المناسبة والقالب', 'Pick Occasion & Template'),
                desc: t('من بين 15 مناسبة و10 قوالب تفاعلية بتصاميم مختلفة.', 'Choose from 15 occasions and 10 distinct animated templates.'),
              },
              {
                num: '02',
                title: t('خصّص الرسالة والوسائط والألعاب', 'Customize Media & Games'),
                desc: t('أضف الصور، الموسيقى، صندوق المفاجأة، عجلة الحظ، وموعد الفتح.', 'Add photos, music, surprise layers, spin wheel, and schedule.'),
              },
              {
                num: '03',
                title: t('شارك الرابط الفريد', 'Share Your Private Link'),
                desc: t('أرسل الرابط أو رمز QR عبر WhatsApp أو Telegram ليُفتح في اللحظة المثالية.', 'Send your /g/ link or QR code via WhatsApp or Telegram.'),
              },
            ].map((step) => (
              <GlassCard key={step.num} className="p-5">
                <span className="font-display-en text-xs font-semibold tracking-[0.22em] text-[#e5c57a]">
                  {step.num}
                </span>
                <h3 className="mt-2 text-base font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed opacity-70">{step.desc}</p>
              </GlassCard>
            ))}
          </div>
        </section>

        {/* Trust strip */}
        <section className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs opacity-65">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#e5c57a]" />
            {t('تحقق من التوقيت عبر الخادم', 'Server-Verified Unlock Time')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#e5c57a]" />
            {t('تخزين وسائط خاص بروابط مؤقتة', 'Private Signed Media Storage')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#e5c57a]" />
            {t('عربي / إنجليزي ومظهر داكن وفاتح', 'AR/EN & Dark/Light Mode')}
          </span>
        </section>
      </main>

      <SiteFooter
        onCreateNew={() => onCreateNew()}
        onCreateTree={onCreateTree}
        onOpenDashboard={onOpenDashboard}
        onOpenAccount={onOpenAccount}
        onOpenAbout={onOpenAbout}
      />
    </div>
  );
}
