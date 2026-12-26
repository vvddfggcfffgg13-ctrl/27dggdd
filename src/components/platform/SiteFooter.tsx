import { Code2, Gift, Info, LayoutDashboard, Trees, User } from 'lucide-react';
import { usePreferences } from '../../contexts/PreferencesContext';

interface SiteFooterProps {
  compact?: boolean;
  onCreateNew?: () => void;
  onCreateTree?: () => void;
  onOpenDashboard?: () => void;
  onOpenAccount?: () => void;
  onOpenAbout?: () => void;
}

export function SiteFooter({
  compact = false,
  onCreateNew,
  onCreateTree,
  onOpenDashboard,
  onOpenAccount,
  onOpenAbout,
}: SiteFooterProps) {
  const { t } = usePreferences();

  return (
    <footer className="relative z-10 border-t border-white/[0.08] py-8">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {!compact && (onCreateNew || onCreateTree || onOpenDashboard || onOpenAccount || onOpenAbout) && (
          <div className="mb-6 flex flex-col items-center justify-between gap-4 border-b border-white/[0.06] pb-6 text-xs sm:flex-row">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-[#e5c57a]/35 bg-[#e5c57a]/12 text-[#e5c57a]">
                <Gift className="h-4 w-4" />
              </span>
              <div className="text-start">
                <span className="font-display-en block text-sm font-semibold tracking-[0.22em]">
                  MOMENTS
                </span>
                <span className="block text-[11px] opacity-60">
                  {t('كل لحظة تستحق ما يميزها.', 'Every Moment Deserves Something Special.')}
                </span>
              </div>
            </div>

            <nav aria-label={t('روابط التذييل', 'Footer navigation')} className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 opacity-78">
              {onCreateNew && (
                <button
                  type="button"
                  onClick={onCreateNew}
                  className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                >
                  <Gift className="h-3.5 w-3.5" />
                  <span>{t('إنشاء هدية', 'Create Gift')}</span>
                </button>
              )}
              {onCreateTree && (
                <button
                  type="button"
                  onClick={onCreateTree}
                  className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                >
                  <Trees className="h-3.5 w-3.5" />
                  <span>{t('شجرة الهدايا', 'Gift Tree')}</span>
                </button>
              )}
              {onOpenDashboard && (
                <button
                  type="button"
                  onClick={onOpenDashboard}
                  className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                >
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  <span>{t('لحظاتي', 'My Moments')}</span>
                </button>
              )}
              {onOpenAccount && (
                <button
                  type="button"
                  onClick={onOpenAccount}
                  className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                >
                  <User className="h-3.5 w-3.5" />
                  <span>{t('الحساب', 'Account')}</span>
                </button>
              )}
              {onOpenAbout && (
                <button
                  type="button"
                  onClick={onOpenAbout}
                  className="inline-flex cursor-pointer items-center gap-1.5 transition hover:text-[#e5c57a]"
                >
                  <Info className="h-3.5 w-3.5" />
                  <span>{t('حول التطبيق', 'About')}</span>
                </button>
              )}
            </nav>
          </div>
        )}

        {/* Copyright & Developer Attribution */}
        <div className="flex flex-col items-center justify-between gap-3 text-center text-xs sm:flex-row sm:text-start">
          <p dir="ltr" className="opacity-65">
            © 2026 <span className="font-display-en font-semibold tracking-[0.14em]">MOMENTS</span>. All Rights Reserved.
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
