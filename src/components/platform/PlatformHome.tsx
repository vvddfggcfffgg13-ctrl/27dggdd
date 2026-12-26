import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  Eye,
  Filter,
  FlaskConical,
  Gift,
  Layers,
  Lightbulb,
  Lock,
  PartyPopper,
  Plus,
  Search,
  Sparkles,
  Timer,
  Trees,
  Users,
  Wand2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import { INTERACTIVE_EXPERIENCES, type ExperiencePreset } from '../../data/experiences';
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
import { LumoraMark } from '../lumora/LumoraBrand';
import { LumoraNav } from '../lumora/LumoraNav';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { UnifiedEmoji } from '../ui/UnifiedEmoji';
import { MiniGiftTreeIllustration } from './GiftTreeScene';
import { SiteFooter } from './SiteFooter';

interface PlatformHomeProps {
  onCreateNew: (templateId?: TemplateId, occasionId?: OccasionId) => void;
  onCreateTree?: (initialTab?: 'appearance' | 'boxes' | 'wishes') => void;
  onExploreDemo: () => void;
  onOpenDashboard: () => void;
  onOpenAccount: () => void;
  onOpenAbout?: () => void;
  onOpenLogin: () => void;
  onEditGreeting?: (id: string) => void;
  onEditTree?: (id: string) => void;
  onOpenAdmin?: () => void;
  scrollToExplore?: boolean;
}

const EXPERIENCE_ICONS: Record<ExperiencePreset['iconName'], typeof Gift> = {
  book: BookOpen,
  jar: FlaskConical,
  tree: Trees,
  lock: Lock,
  box: Gift,
  cake: PartyPopper,
  cards: Layers,
  users: Users,
};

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
  scrollToExplore = false,
}: PlatformHomeProps) {
  const { user, profile } = useAuth();
  const { isArabic, theme, t } = usePreferences();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOccasion, setSelectedOccasion] = useState<OccasionId | 'all'>('all');
  const [selectedLayout, setSelectedLayout] = useState<string>('all');
  const [myGifts, setMyGifts] = useState<GreetingMeta[]>([]);

  useEffect(() => {
    if (!scrollToExplore) return;
    const timer = window.setTimeout(() => {
      document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' });
    }, 120);
    return () => window.clearTimeout(timer);
  }, [scrollToExplore]);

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

  const displayName =
    profile?.displayName || user?.displayName || user?.email?.split('@')[0] || '';
  const DirArrow = isArabic ? ArrowLeft : ArrowRight;

  const handleLaunchExperience = (exp: ExperiencePreset) => {
    if (exp.launchKind === 'tree' && onCreateTree) {
      onCreateTree(exp.treeInitialTab);
      return;
    }
    onCreateNew(exp.templateId, exp.occasionId);
  };

  const scrollToExploreSection = () => {
    document.getElementById('explore')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="moments-page relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      {theme === 'dark' && <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="blue" />}

      <LumoraNav
        active={scrollToExplore ? 'explore' : 'home'}
        onHome={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        onExplore={scrollToExploreSection}
        onCreate={() => onCreateNew()}
        onMyExperiences={onOpenDashboard}
        onProfile={onOpenAccount}
        onLogin={onOpenLogin}
      />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-10 sm:px-6 sm:pt-16">
        {/* Hero Section */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-[20px] border border-[#e5c57a]/35 bg-[#e5c57a]/10 shadow-[0_14px_38px_-12px_rgba(232,196,111,0.45)]">
            <LumoraMark className="h-8 w-8" />
          </div>

          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#e5c57a]">
            {user && displayName
              ? t(`أهلاً بعودتك، ${displayName}`, `Welcome back, ${displayName}`)
              : 'LUMORA · Every Moment Deserves Magic.'}
          </p>

          <h1 className="mt-4 text-balance text-3xl font-bold leading-[1.2] tracking-tight sm:text-5xl lg:text-[56px]">
            {t('حوّل أجمل لحظاتك إلى', 'Turn Meaningful Moments Into')}
            <br />
            <span className="text-gold-gradient">
              {t('تجارب رقمية ساحرة', 'Unforgettable Digital Magic')}
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-sm font-light leading-relaxed opacity-75 sm:text-base">
            {t(
              'صمّم شجرة الهدايا والأمنيات، صناديق المفاجآت ثلاثية الأبعاد، كتب الذكريات، أو الرسائل المؤجلة — وشاركها برابط خاص وموثّق في اللحظة المثالية.',
              'Craft interactive Gift & Wish Trees, 3D surprise boxes, memory books, and scheduled letters — shared through a private link unlocked at the exact right moment.'
            )}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <GlassButton variant="primary" size="lg" onClick={() => onCreateNew()}>
              <Plus className="h-4.5 w-4.5" />
              <span>{t('أنشئ تجربة جديدة', 'Create Experience')}</span>
            </GlassButton>
            {onCreateTree && (
              <GlassButton variant="secondary" size="lg" onClick={() => onCreateTree('appearance')}>
                <Trees className="h-4.5 w-4.5 text-[#e5c57a]" />
                <span>{t('شجرة الهدايا والأمنيات', 'LUMORA Tree')}</span>
              </GlassButton>
            )}
          </div>

          <button
            type="button"
            onClick={onExploreDemo}
            className="mt-5 inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium opacity-72 transition hover:text-[#e5c57a] hover:opacity-100"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>{t('شاهد التجربة السينمائية الحية', 'Preview live cinematic experience')}</span>
          </button>
        </section>

        {/* LUMORA TREE Spotlight (Gift Tree + Wish Tree) */}
        {onCreateTree && (
          <section className="mt-16">
            <GlassCard className="overflow-hidden p-6 sm:p-9">
              <div className="grid grid-cols-1 items-center gap-8 md:grid-cols-[1fr_auto]">
                <div className="space-y-4 text-center md:text-start">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e5c57a]">
                    {t('التجربة الأبرز · LUMORA Tree', 'Signature Experience · LUMORA Tree')}
                  </p>
                  <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                    {t('شجرة الهدايا والأمنيات التفاعلية', 'Interactive Gift & Wish Tree')}
                  </h2>
                  <p className="max-w-xl text-sm font-light leading-relaxed opacity-78">
                    {t(
                      'اجمع بين صناديق الهدايا الملوّنة تحت الشجرة والأمنيات المضيئة المعلّقة على أغصانها — مع إمكانية التكبير والتحريك، 5 أنماط، 5 خلفيات، وموسيقى ومشاركة فورية برمز QR.',
                      'Unite up to 12 wrapped gift boxes beneath the tree with glowing wish ornaments hanging on its branches — complete with zoom & pan, 5 styles, 5 backdrops, music, and QR sharing.'
                    )}
                  </p>
                  <div className="flex flex-wrap items-center justify-center gap-3 pt-1 md:justify-start">
                    <GlassButton variant="primary" size="md" onClick={() => onCreateTree('appearance')}>
                      <Trees className="h-4 w-4" />
                      <span>{t('ابدأ شجرتك الآن', 'Build Your Tree')}</span>
                    </GlassButton>
                    <GlassButton variant="secondary" size="md" onClick={() => onCreateTree('wishes')}>
                      <Sparkles className="h-4 w-4 text-[#e5c57a]" />
                      <span>{t('وضع جدار الأمنيات', 'Start Wish Tree')}</span>
                    </GlassButton>
                  </div>
                </div>

                <div className="relative mx-auto flex h-60 w-60 items-center justify-center rounded-[30px] border border-white/12 bg-[radial-gradient(circle_at_50%_28%,#1d2f5e_0%,#0a1228_58%,#050912_100%)] p-3 shadow-2xl">
                  <MiniGiftTreeIllustration
                    styleId="royal_pine"
                    ornamentSetId="champagne_gold"
                    className="h-52 w-auto drop-shadow-[0_14px_26px_rgba(0,0,0,0.45)]"
                  />
                </div>
              </div>
            </GlassCard>
          </section>
        )}

        {/* 8 Interactive Digital Experiences */}
        <section id="explore" className="mt-16 scroll-mt-24">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#e5c57a]">
                {t('تجارب لومورا التفاعلية', 'Explore Experiences')}
              </p>
              <h2 className="mt-1 text-xl font-bold sm:text-2xl">
                {t('8 تجارب رقمية جاهزة للتخصيص', '8 Ready-to-Craft Digital Experiences')}
              </h2>
            </div>
            <span className="text-xs opacity-60">
              {t('اضغط على أي تجربة لبدء تصميمها فوراً', 'Tap any experience to launch the studio')}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
            {INTERACTIVE_EXPERIENCES.map((exp) => {
              const Icon = EXPERIENCE_ICONS[exp.iconName];
              return (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => handleLaunchExperience(exp)}
                  className="ios-glass group flex cursor-pointer flex-col items-start justify-between rounded-[24px] p-5 text-start transition-transform hover:-translate-y-1 hover:border-[#e5c57a]/45"
                >
                  <div>
                    <span
                      className="flex h-10 w-10 items-center justify-center rounded-2xl"
                      style={{ backgroundColor: exp.surfaceTint, color: exp.accent }}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-base font-semibold">
                      {isArabic ? exp.titleAr : exp.titleEn}
                    </h3>
                    <p className="mt-1.5 text-xs font-light leading-relaxed opacity-72">
                      {isArabic ? exp.subtitleAr : exp.subtitleEn}
                    </p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-[#e5c57a]">
                    <span>{t('ابدأ الآن', 'Start')}</span>
                    <DirArrow className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Core Pillars Highlight: Delayed Messages, Surprise Box, Memory Book */}
        <section className="mt-14">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            {[
              {
                icon: Timer,
                title: t('الرسائل المؤجلة والعدّ التنازلي', 'Scheduled Delayed Messages'),
                desc: t(
                  'أغلق هديتك حتى موعد عيد الميلاد أو رأس السنة بتحقق حقيقي عبر الخادم.',
                  'Lock your gift until a birthday or celebration with server-verified timing.'
                ),
                action: () => onCreateNew('apple_liquid_glass'),
              },
              {
                icon: Gift,
                title: t('صناديق المفاجآت ثلاثية الأبعاد', '3D Surprise Boxes'),
                desc: t(
                  'فتح تفاعلي بطبقات مفاجأة وكونفيتي ومؤثرات صوتية ناعمة وعجلة حظ.',
                  'Unwrap layered surprises with confetti, soft chime SFX, and a spin wheel.'
                ),
                action: () => onCreateNew('interactive_gift_box'),
              },
              {
                icon: BookOpen,
                title: t('كتب الذكريات وجدار الأمنيات', 'Memory Books & Wish Walls'),
                desc: t(
                  'اجمع الصور والقصص والأمنيات في صفحة أنيقة تدوم إلى الأبد.',
                  'Gather photos, captions, and wishes into an editorial keepsake link.'
                ),
                action: () => onCreateNew('memory_album'),
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.title}
                  type="button"
                  onClick={item.action}
                  className="ios-glass-subtle group flex cursor-pointer items-start gap-4 rounded-[24px] p-5 text-start transition hover:border-[#e5c57a]/45"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#e5c57a]/12 text-[#e5c57a]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold">{item.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed opacity-70">{item.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* User's Recent Experiences (when signed in) */}
        {user && myGifts.length > 0 && (
          <section className="mt-16">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold sm:text-xl">
                {t('أحدث تجاربك', 'Your Recent Experiences')}
              </h2>
              <button
                type="button"
                onClick={onOpenDashboard}
                className="cursor-pointer text-xs font-medium text-[#e5c57a] hover:underline"
              >
                {t('عرض الكل في تجاربي', 'View all in My Experiences')}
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
                      <span className="inline-flex items-center gap-1.5">
                        {isTree ? (
                          <>
                            <Trees className="h-3.5 w-3.5 text-[#e5c57a]" />
                            <span>{t('شجرة لومورا', 'LUMORA Tree')}</span>
                          </>
                        ) : (
                          <>
                            {occ?.emoji ? (
                              <UnifiedEmoji emoji={occ.emoji} className="text-sm" />
                            ) : (
                              <Gift className="h-3.5 w-3.5 text-[#e5c57a]" />
                            )}
                            <span>{isArabic ? occ?.labelAr : occ?.labelEn}</span>
                          </>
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

        {/* Occasions */}
        <section className="mt-16">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <CalendarDays className="h-5 w-5 text-[#e5c57a]" />
              <h2 className="text-lg font-semibold sm:text-xl">
                {t('المناسبات القادمة', 'Upcoming Occasions')}
              </h2>
            </div>
            <span className="text-xs opacity-60">
              {t('مُحدّثة تلقائياً', 'Updated dynamically')}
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
                  <span className="text-[11px] font-medium tabular-nums text-[#e5c57a]">
                    {occ.daysUntil === 0
                      ? t('اليوم', 'Today')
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

          <div className="mt-5 flex flex-wrap gap-2">
            {OCCASIONS.map((occ) => (
              <button
                key={occ.id}
                type="button"
                onClick={() => onCreateNew(occ.recommendedTemplateId, occ.id)}
                className="ios-glass-subtle inline-flex cursor-pointer items-center gap-2 rounded-full px-3.5 py-2 text-xs font-medium transition hover:border-[#e5c57a]/45"
              >
                <UnifiedEmoji emoji={occ.emoji} className="text-sm" />
                <span>{isArabic ? occ.labelAr : occ.labelEn}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Template Search & Library */}
        <section id="templates" className="mt-16 scroll-mt-24">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold sm:text-2xl">
                {t('القوالب المميزة', 'Featured Templates')}
              </h2>
              <p className="mt-1 text-xs opacity-65 sm:text-sm">
                {t(
                  `${filteredTemplates.length} قالب تفاعلي مختلف التصميم وطريقة الفتح`,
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

          <GlassCard className="mb-5 p-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute start-3.5 top-1/2 h-4 w-4 -translate-y-1/2 opacity-50" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('ابحث عن قالب، فكرة، أو نمط تجربة...', 'Search templates, ideas, or styles...')}
                  className="editor-input ps-10"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Filter className="h-3.5 w-3.5 text-[#e5c57a]" />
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
                    <div className="flex items-center justify-between text-[10px] font-medium">
                      <span className="uppercase tracking-[0.16em]" style={{ color: tpl.accent }}>
                        {tpl.layoutKind}
                      </span>
                      {tpl.popular && (
                        <span className="text-white/90">{t('الأكثر استخداماً', 'Popular')}</span>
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
                      <span>{t('استخدم القالب', 'Use template')}</span>
                      <DirArrow className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Discover Ideas */}
        <section className="mt-16">
          <div className="mb-5 flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-[#e5c57a]" />
            <h2 className="text-lg font-semibold sm:text-xl">
              {t('أفكار ملهمة', 'Inspiring Ideas')}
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

        {/* How LUMORA Works */}
        <section className="mt-16">
          <h2 className="mb-5 text-center text-xl font-bold sm:text-2xl">
            {t('كيف تعمل منصة LUMORA؟', 'How LUMORA Works')}
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              {
                num: '01',
                title: t('اختر نوع التجربة', 'Choose Your Experience'),
                desc: t(
                  'ابدأ بشجرة هدايا وأمنيات أو اختر من 8 تجارب و10 قوالب تفاعلية.',
                  'Start with a LUMORA Tree or pick from 8 experiences and 10 templates.'
                ),
              },
              {
                num: '02',
                title: t('خصّص التفاصيل والسحر', 'Personalize Every Detail'),
                desc: t(
                  'أضف الرسالة، الصور، الموسيقى، الألعاب التفاعلية، وموعد الفتح المجدول.',
                  'Add your letter, photos, music, mini-games, and scheduled reveal.'
                ),
              },
              {
                num: '03',
                title: t('شارك الرابط الخاص', 'Share Your Private Link'),
                desc: t(
                  'أرسل الرابط الفريد أو رمز QR عبر WhatsApp أو Telegram ليُفتح في اللحظة المثالية.',
                  'Send your unique link or QR code via WhatsApp or Telegram.'
                ),
              },
            ].map((step) => (
              <GlassCard key={step.num} className="p-5">
                <span className="font-display-en text-xs font-semibold tabular-nums tracking-[0.22em] text-[#e5c57a]">
                  {step.num}
                </span>
                <h3 className="mt-2 text-base font-semibold">{step.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed opacity-70">{step.desc}</p>
              </GlassCard>
            ))}
          </div>
        </section>

        {/* Trust Strip */}
        <section className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs opacity-65">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#e5c57a]" />
            {t('تحقق من التوقيت عبر الخادم', 'Server-Verified Unlock Time')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#e5c57a]" />
            {t('توافق كامل مع جميع الروابط السابقة', '100% Backward Compatible Links')}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-[#e5c57a]" />
            {t('عربي / إنجليزي ومظهر داكن وفاتح', 'AR/EN & Dark/Light Mode')}
          </span>
        </section>
      </main>

      <SiteFooter
        onExplore={scrollToExploreSection}
        onCreateNew={() => onCreateNew()}
        onCreateTree={onCreateTree ? () => onCreateTree('appearance') : undefined}
        onOpenDashboard={onOpenDashboard}
        onOpenAccount={onOpenAccount}
        onOpenAbout={onOpenAbout}
      />
    </div>
  );
}
