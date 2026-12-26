import { motion } from 'framer-motion';
import { LayoutDashboard, LogIn, Sparkles, User as UserIcon } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { TEMPLATE_LIST, type TemplateId } from '../../types/platform';
import { ParticleEngine } from '../ParticleEngine';
import { GlassButton } from '../ui/GlassButton';
import { GlassCard } from '../ui/GlassCard';

interface PlatformHomeProps {
  onCreateNew: (templateId?: TemplateId) => void;
  onExploreDemo: () => void;
  onOpenDashboard: () => void;
  onOpenAccount: () => void;
  onOpenLogin: () => void;
}

export function PlatformHome({
  onCreateNew,
  onExploreDemo,
  onOpenDashboard,
  onOpenAccount,
  onOpenLogin,
}: PlatformHomeProps) {
  const { user } = useAuth();

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden bg-[#03050a] text-[#f7f5f0]">
      <ParticleEngine parallax={{ x: 0, y: 0 }} auroraMood="blue" />

      {/* Clean 3-Zone Apple-Style Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#03050a]/60 backdrop-blur-2xl">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-5 py-3.5 sm:px-8">
          <span
            dir="ltr"
            className="font-display-en text-base font-semibold tracking-[0.06em] text-[#f7f5f0] whitespace-nowrap shrink-0 sm:text-lg"
          >
            Moments 2027
          </span>

          <nav className="hidden items-center gap-7 text-sm font-medium text-[#d5dce8]/75 md:flex">
            <button
              type="button"
              onClick={onExploreDemo}
              className="cursor-pointer transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              التجربة
            </button>
            <a
              href="#templates"
              className="transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              القوالب
            </a>
            <button
              type="button"
              onClick={onOpenDashboard}
              className="cursor-pointer transition-colors hover:text-white whitespace-nowrap shrink-0"
            >
              لوحة التحكم
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-3.5 text-xs font-medium text-[#f7f5f0] whitespace-nowrap shrink-0 hover:border-[#e5c57a]/45"
                >
                  <LayoutDashboard className="h-3.5 w-3.5 text-[#e5c57a]" />
                  <span>معايداتي</span>
                </button>
                <button
                  type="button"
                  onClick={onOpenAccount}
                  aria-label="حسابي"
                  className="ios-glass-subtle inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full text-[#f7f5f0] shrink-0 hover:border-[#e5c57a]/45"
                >
                  <UserIcon className="h-4 w-4 text-[#e5c57a]" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={onOpenLogin}
                className="ios-glass-subtle inline-flex h-10 cursor-pointer items-center gap-2 rounded-full px-4 text-xs font-medium text-[#f7f5f0] whitespace-nowrap shrink-0 hover:border-[#e5c57a]/45"
              >
                <LogIn className="h-3.5 w-3.5 text-[#e5c57a]" />
                <span>تسجيل الدخول</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-16 sm:px-8 sm:pt-24">
        {/* Hero */}
        <section className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <motion.h1
            dir="ltr"
            initial={{ opacity: 0, y: 20, filter: 'blur(12px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="font-display-en text-silver-warm text-glow-soft text-balance text-[clamp(2.35rem,6.6vw,4.8rem)] font-semibold leading-[1.06] tracking-[0.04em]"
          >
            CREATE YOUR SPECIAL MOMENT.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.16 }}
            className="mt-6 text-[clamp(1.25rem,3vw,1.8rem)] font-medium text-[#e5c57a]"
          >
            «اصنع لحظة جميلة لشخص يستحقها.»
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.28 }}
            className="mt-4 max-w-[44ch] text-balance text-[clamp(1rem,2.1vw,1.18rem)] font-light leading-[1.9] text-[#d5dce8]/80"
          >
            «أنشئ معايدتك الخاصة، اختر الموسيقى، اكتب رسالتك، أضف الصور، وشاركها مع من تحب عبر رابط خاص.»
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.42 }}
            className="mt-10 flex flex-wrap items-center justify-center gap-3.5"
          >
            <GlassButton variant="primary" size="lg" onClick={() => onCreateNew()}>
              <Sparkles className="h-4 w-4 text-[#e5c57a]" />
              <span>أنشئ معايدتك الآن ✨</span>
            </GlassButton>
            <GlassButton variant="secondary" size="lg" onClick={onExploreDemo}>
              اكتشف التجربة.
            </GlassButton>
          </motion.div>

          {/* Compact mobile dashboard button */}
          <div className="mt-6 md:hidden">
            <button
              type="button"
              onClick={onOpenDashboard}
              className="text-xs text-[#d5dce8]/65 underline underline-offset-4 hover:text-[#e5c57a]"
            >
              الانتقال إلى لوحة التحكم ومعايداتي
            </button>
          </div>
        </section>

        {/* Template Showcase */}
        <section id="templates" className="mt-24 sm:mt-28">
          <div className="mb-9 text-center">
            <h2 className="text-2xl font-semibold text-[#f7f5f0] sm:text-3xl">
              قوالب مصممة بعناية
            </h2>
            <p className="mt-2 text-sm font-light text-[#d5dce8]/65 sm:text-base">
              اختر أي قالب لبدء إنشاء معايدتك بهويته البصرية الكاملة
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {TEMPLATE_LIST.map((tpl, idx) => (
              <motion.div
                key={tpl.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 + idx * 0.06 }}
              >
                <GlassCard
                  interactive
                  onClick={() => onCreateNew(tpl.id)}
                  className="group flex h-full cursor-pointer flex-col overflow-hidden p-3.5 transition-all hover:border-[#e5c57a]/40"
                >
                  <div
                    className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] border border-white/12 p-4 flex flex-col justify-between"
                    style={{ background: tpl.previewGradient }}
                  >
                    <span
                      dir="ltr"
                      className="font-display-en text-[11px] tracking-[0.22em] opacity-80"
                      style={{ color: tpl.textMuted }}
                    >
                      2027
                    </span>
                    <div className="text-right">
                      <span
                        className="block text-sm font-semibold"
                        style={{ color: tpl.accent }}
                      >
                        {tpl.name}
                      </span>
                      <span
                        dir="ltr"
                        className="block text-[11px] opacity-75"
                        style={{ color: tpl.textPrimary }}
                      >
                        {tpl.nameEn}
                      </span>
                    </div>
                  </div>
                  <div className="px-1.5 pb-1 pt-3.5 text-right">
                    <p className="text-xs font-light leading-relaxed text-[#d5dce8]/78">
                      {tpl.description}
                    </p>
                  </div>
                </GlassCard>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
