import { Code2, Compass, Gift, Info, LayoutGrid, Trees, User } from 'lucide-react';
import { usePreferences } from '../../contexts/PreferencesContext';
import { LumoraMark } from '../lumora/LumoraBrand';

interface SiteFooterProps {
  compact?: boolean;
  onCreateNew?: () => void;
  onCreateTree?: () => void;
  onExplore?: () => void;
  onOpenDashboard?: () => void;
  onOpenAccount?: () => void;
  onOpenAbout?: () => void;
}

export function SiteFooter({
  compact = false,
  onCreateNew,
  onCreateTree,
  onExplore,
  onOpenDashboard,
  onOpenAccount,
  onOpenAbout,
}: SiteFooterProps) {
  const { t } = usePreferences();

  return (
    <footer className="relative z-10 border-t border-white/[0.08] py-8 pb-24 md:pb-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {!compact &&
          (onCreateNew || onCreateTree || onExplore || onOpenDashboard || onOpenAccount || onOpenAbout) && (
            <div className="mb-6 flex flex-col items-center justify-between gap-4 border-b border-white/[0.06] pb-6 text-xs sm:flex-row">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#e5c57a]/35 bg-[#e5c57a]/12">
                  <LumoraMark className="h-5 w-5" />
                </span>
                <div className="text-start">
                  <span dir="ltr" className="font-display-en block text-sm font-semibold tracking-[0.26em]">
                    LUMORA
                  </span>
                  <span className="block text-[11px] opacity-60">
                    {t('كل لحظة تستحق السحر.', 'Every Moment Deserves Magic.')}
                  </span>
                </div>
              </div>

              <nav
                aria-label={t('روابط التذييل', 'Footer navigation')}
                className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 opacity-78"
              >
                {onExplore && (
                  <button
                    type="button"
                    onClick={onExplore}
                    className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                  >
                    <Compass className="h-3.5 w-3.5" />
                    <span>{t('استكشف', 'Explore')}</span>
                  </button>
                )}
                {onCreateNew && (
                  <button
                    type="button"
                    onClick={onCreateNew}
                    className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                  >
                    <Gift className="h-3.5 w-3.5" />
                    <span>{t('إنشاء تجربة', 'Create Experience')}</span>
                  </button>
                )}
                {onCreateTree && (
                  <button
                    type="button"
                    onClick={onCreateTree}
                    className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                  >
                    <Trees className="h-3.5 w-3.5" />
                    <span>{t('شجرة لومورا', 'LUMORA Tree')}</span>
                  </button>
                )}
                {onOpenDashboard && (
                  <button
                    type="button"
                    onClick={onOpenDashboard}
                    className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                  >
                    <LayoutGrid className="h-3.5 w-3.5" />
                    <span>{t('تجاربي', 'My Experiences')}</span>
                  </button>
                )}
                {onOpenAccount && (
                  <button
                    type="button"
                    onClick={onOpenAccount}
                    className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                  >
                    <User className="h-3.5 w-3.5" />
                    <span>{t('الحساب', 'Profile')}</span>
                  </button>
                )}
                {onOpenAbout && (
                  <button
                    type="button"
                    onClick={onOpenAbout}
                    className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                  >
                    <Info className="h-3.5 w-3.5" />
                    <span>{t('حول المنصة', 'About')}</span>
                  </button>
                )}
              </nav>
            </div>
          )}

        {/* Copyright & Developer Attribution */}
        <div className="flex flex-col items-center justify-between gap-3 text-center text-xs sm:flex-row sm:text-start">
          <p dir="ltr" className="opacity-65">
            © 2026 <span className="font-display-en font-semibold tracking-[0.16em]">LUMORA</span>. All Rights Reserved.
          </p>

          <div className="ios-glass-subtle inline-flex items-center gap-2 rounded-full border border-[#e5c57a]/22 px-4 py-1.5">
            <Code2 className="h-3.5 w-3.5 shrink-0 text-[#e5c57a]" />
            <span className="text-[11px] leading-snug">
              <span className="opacity-70">Designed &amp; Developed by </span>
              <span className="text-gold-gradient font-semibold">Mustafa Nazim</span>
              <span className="mx-1.5 opacity-40">—</span>
              <span className="font-semibold text-[#e5c57a]">مصطفى ناظم</span>
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
