import {
  ArrowRight,
  Clock,
  Code2,
  Dices,
  Gift,
  Globe,
  Heart,
  Lock,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  Trees,
} from 'lucide-react';
import { usePreferences } from '../../contexts/PreferencesContext';
import { ParticleEngine } from '../ParticleEngine';
import { LumoraMark } from '../lumora/LumoraBrand';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';
import { SiteFooter } from './SiteFooter';

interface AboutPageProps {
  onBackHome: () => void;
  onCreateNew: () => void;
  onCreateTree: () => void;
  onOpenDashboard: () => void;
  onOpenAccount: () => void;
}

export function AboutPage({
  onBackHome,
  onCreateNew,
  onCreateTree,
  onOpenDashboard,
  onOpenAccount,
}: AboutPageProps) {
  const { lang, isArabic, theme, toggleLanguage, toggleTheme, t } = usePreferences();

  const highlights = [
    {
      icon: Trees,
      title: t('شجرة الهدايا والأمنيات — LUMORA Tree', 'LUMORA Gift & Wish Tree'),
      desc: t(
        'تجربة تفاعلية تجمع صناديق الهدايا الملوّنة مع أمنيات مضيئة معلّقة على الأغصان وتكبير وتحريك سلس ومشاركة فورية.',
        'An interactive tree combining up to 12 gift boxes with hanging wish ornaments, smooth zoom & pan, and instant sharing.'
      ),
    },
    {
      icon: Gift,
      title: t('صندوق هدايا ثلاثي الأبعاد وظرف تفاعلي', '3D Gift Box & Interactive Envelope'),
      desc: t(
        'تجربة فتح سينمائية مخصصة حسب القالب مع رسائل أدبية وصور وموسيقى ومؤثرات صوتية وبصرية اختيارية.',
        'Cinematic reveal tailored to each template with literary letters, photos, music, and optional celebratory effects.'
      ),
    },
    {
      icon: Dices,
      title: t('8 تجارب رقمية وألعاب مفاجآت', '8 Experiences & Mini-Games'),
      desc: t(
        'كتاب ذكريات، جرة ذكريات، جدار أمنيات، رسائل مؤجلة، عجلة حظ، رسالة سرية، مطابقة البطاقات، واختبار شخصي.',
        'Memory book, memory jar, wish wall, delayed secret letters, spin wheel, memory match, and personal quiz.'
      ),
    },
    {
      icon: Clock,
      title: t('موعد فتح موثّق بالخادم', 'Server-Verified Scheduling'),
      desc: t(
        'عدّ تنازلي دقيق يُتحقق منه عبر الخادم لتُفتح رسائلك وهداياك في اللحظة المثالية تماماً.',
        'Accurate server-verified countdown unlocking your messages and gifts at the exact right moment.'
      ),
    },
    {
      icon: ShieldCheck,
      title: t('خصوصية وأمان وتوافق كامل', 'Privacy, Security & Continuity'),
      desc: t(
        'حفظ آمن متوافق 100% مع جميع الهدايا والروابط والحسابات السابقة دون أي فقدان للبيانات.',
        'Safe, additive storage keeping every existing gift, account, and shared link completely intact.'
      ),
    },
    {
      icon: Sparkles,
      title: t('لغة تصميم iOS 26 Liquid Glass', 'iOS 26 Liquid Glass Craft'),
      desc: t(
        'واجهة ثنائية اللغة (عربي/إنجليزي) بوضعين داكن وفاتح، تنقل حديث للهاتف وسطح المكتب، وأيقونات موحّدة.',
        'Bilingual AR/EN design in dark and light modes with fluid mobile bottom navigation and unified vector icons.'
      ),
    },
  ];

  return (
    <div className="moments-page relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      {theme === 'dark' && <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="calm" />}

      {/* Top Glass Header */}
      <header className="moments-header sticky top-0 z-30 border-b border-white/[0.08] bg-[#040710]/75 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <button
            type="button"
            onClick={onBackHome}
            className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium whitespace-nowrap"
          >
            <ArrowRight className={`h-4 w-4 ${isArabic ? '' : 'rotate-180'}`} />
            <span>{t('الرئيسية', 'Home')}</span>
          </button>

          <h1 className="text-sm font-semibold sm:text-base">
            {t('حول منصة LUMORA', 'About LUMORA')}
          </h1>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              className="ios-glass-subtle inline-flex h-9 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap"
            >
              <Globe className="h-3.5 w-3.5 text-[#e5c57a]" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t('تبديل المظهر', 'Toggle theme')}
              className="ios-glass-subtle flex h-9 w-9 cursor-pointer items-center justify-center rounded-full"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-[#e5c57a]" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-5xl space-y-10 px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        {/* Hero Brand Card */}
        <section className="mx-auto max-w-2xl text-center">
          <div className="mx-auto mb-5 flex h-18 w-18 items-center justify-center rounded-[24px] border border-[#e5c57a]/40 bg-[#e5c57a]/12 shadow-[0_18px_46px_-14px_rgba(232,201,125,0.45)]">
            <LumoraMark className="h-10 w-10" />
          </div>
          <h2 dir="ltr" className="font-display-en text-gold-gradient text-3xl font-bold tracking-[0.26em] sm:text-5xl">
            LUMORA
          </h2>
          <p className="mt-2 text-sm font-medium text-[#e5c57a] sm:text-base">
            {t('كل لحظة تستحق السحر. · Every Moment Deserves Magic.', 'Every Moment Deserves Magic.')}
          </p>
          <p className="mx-auto mt-4 max-w-xl text-sm font-light leading-relaxed opacity-78 sm:text-base">
            {t(
              'منصة رقمية عالمية لصناعة الهدايا والتجارب والذكريات التفاعلية طوال العام — صُممت لتمنح كل لحظة سحرها الخاص ولمستها العاطفية الدافئة.',
              'A refined digital platform for interactive experiences, gifts, and timeless memories all year round — crafted to turn every moment into magic.'
            )}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <GlassButton variant="primary" size="md" onClick={onCreateNew}>
              <Sparkles className="h-4 w-4" />
              <span>{t('أنشئ تجربة جديدة', 'Create Experience')}</span>
            </GlassButton>
            <GlassButton variant="secondary" size="md" onClick={onCreateTree}>
              <Trees className="h-4 w-4 text-[#e5c57a]" />
              <span>{t('استكشف شجرة لومورا', 'Build LUMORA Tree')}</span>
            </GlassButton>
          </div>
        </section>

        {/* Capabilities Grid */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {highlights.map((item) => {
            const Icon = item.icon;
            return (
              <GlassCard key={item.title} className="p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[#e5c57a]/30 bg-[#e5c57a]/12 text-[#e5c57a]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-base font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-xs font-light leading-relaxed opacity-75">
                  {item.desc}
                </p>
              </GlassCard>
            );
          })}
        </section>

        {/* Developer & Copyright Card */}
        <section>
          <GlassCard className="mx-auto max-w-2xl p-7 text-center sm:p-9">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e5c57a]/35 bg-[#e5c57a]/14 text-[#e5c57a]">
              <Code2 className="h-6 w-6" />
            </div>

            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#e5c57a]">
              {t('التصميم والتطوير والحقوق', 'Design, Development & Rights')}
            </p>

            <h3 className="mt-3 text-xl font-bold sm:text-2xl">
              <span className="text-gold-gradient">Mustafa Nazim</span>
              <span className="mx-2 opacity-35">—</span>
              <span>مصطفى ناظم</span>
            </h3>

            <p className="mt-2 text-sm opacity-80">
              Designed &amp; Developed by Mustafa Nazim — مصطفى ناظم
            </p>

            <div className="mx-auto my-5 h-px w-20 bg-gradient-to-r from-transparent via-[#e5c57a]/55 to-transparent" />

            <p dir="ltr" className="text-xs font-medium opacity-75 sm:text-sm">
              © 2026 LUMORA. All Rights Reserved.
            </p>

            <p className="mx-auto mt-4 inline-flex items-center gap-1.5 text-[11px] opacity-72">
              <Heart className="h-3.5 w-3.5 text-[#e5c57a]" />
              <span>
                {t(
                  'صُنع بعناية لتخليد أجمل اللحظات الرقمية',
                  'Crafted with care to celebrate meaningful moments'
                )}
              </span>
            </p>
          </GlassCard>
        </section>

        {/* Icons & Emoji Note */}
        <section className="mx-auto max-w-2xl">
          <div className="ios-glass-subtle flex items-start gap-3 rounded-2xl p-4 text-xs leading-relaxed opacity-75">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-[#e5c57a]" />
            <p>
              {t(
                'تُعرض الإيموجي بخط Apple Color Emoji الأصلي على أجهزة Apple، وبمجموعة Twemoji SVG المرخّصة (CC-BY 4.0) على أجهزة Android وWindows وLinux لضمان مظهر لوني موحّد ومتوافق قانونياً، مع أيقونات واجهة موحّدة عبر مكتبة Lucide.',
                'Emojis render natively with Apple Color Emoji on Apple devices and with licensed Twemoji SVGs (CC-BY 4.0) on Android, Windows, and Linux for a crisp, unified appearance. Functional UI icons use unified Lucide vectors.'
              )}
            </p>
          </div>
        </section>
      </main>

      <SiteFooter
        onCreateNew={onCreateNew}
        onCreateTree={onCreateTree}
        onOpenDashboard={onOpenDashboard}
        onOpenAccount={onOpenAccount}
      />
    </div>
  );
}
