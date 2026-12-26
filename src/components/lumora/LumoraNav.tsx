import {
  Compass,
  Globe,
  Home,
  LayoutGrid,
  Moon,
  Plus,
  Sun,
  User,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePreferences } from '../../contexts/PreferencesContext';
import { LumoraWordmark } from './LumoraBrand';

export type LumoraNavKey = 'home' | 'explore' | 'create' | 'experiences' | 'profile';

interface LumoraNavProps {
  active: LumoraNavKey;
  onHome: () => void;
  onExplore: () => void;
  onCreate: () => void;
  onMyExperiences: () => void;
  onProfile: () => void;
  onLogin?: () => void;
  showBottomBar?: boolean;
}

export function LumoraNav({
  active,
  onHome,
  onExplore,
  onCreate,
  onMyExperiences,
  onProfile,
  onLogin,
  showBottomBar = true,
}: LumoraNavProps) {
  const { user, profile } = useAuth();
  const { lang, theme, toggleLanguage, toggleTheme, t } = usePreferences();

  const displayName =
    profile?.displayName || user?.displayName || user?.email?.split('@')[0] || '';

  const navItems: { key: LumoraNavKey; label: string; icon: typeof Home; action: () => void }[] = [
    { key: 'home', label: t('الرئيسية', 'Home'), icon: Home, action: onHome },
    { key: 'explore', label: t('استكشف', 'Explore'), icon: Compass, action: onExplore },
    { key: 'create', label: t('إنشاء', 'Create'), icon: Plus, action: onCreate },
    {
      key: 'experiences',
      label: t('تجاربي', 'My Experiences'),
      icon: LayoutGrid,
      action: onMyExperiences,
    },
    {
      key: 'profile',
      label: t('حسابي', 'Profile'),
      icon: User,
      action: user ? onProfile : onLogin || onProfile,
    },
  ];

  return (
    <>
      {/* Desktop & Mobile Top Liquid Glass Bar */}
      <header className="moments-header sticky top-0 z-30 border-b border-white/[0.08] bg-[#040710]/74 backdrop-blur-2xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          {/* Left Zone: Brand */}
          <button
            type="button"
            onClick={onHome}
            className="shrink-0 cursor-pointer whitespace-nowrap text-start focus:outline-none"
          >
            <LumoraWordmark
              showTagline
              tagline={t('كل لحظة تستحق السحر.', 'Every Moment Deserves Magic.')}
            />
          </button>

          {/* Center Zone: Primary Desktop Navigation */}
          <nav
            aria-label={t('التنقل الرئيسي', 'Primary navigation')}
            className="hidden items-center gap-1 rounded-full border border-white/[0.09] bg-white/[0.03] p-1 md:flex"
          >
            {navItems
              .filter((item) => item.key !== 'create')
              .map((item) => {
                const Icon = item.icon;
                const isActive = active === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={item.action}
                    className={`inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      isActive
                        ? 'bg-[#e5c57a]/18 text-[#e5c57a]'
                        : 'opacity-72 hover:bg-white/[0.06] hover:opacity-100'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    <span>{item.key === 'profile' && user && displayName ? displayName.slice(0, 12) : item.label}</span>
                  </button>
                );
              })}
          </nav>

          {/* Right Zone: Controls + Create CTA */}
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggleLanguage}
              title={t('التبديل للإنجليزية', 'Switch to Arabic')}
              className="ios-glass-subtle inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 text-xs font-medium whitespace-nowrap opacity-85 hover:opacity-100"
            >
              <Globe className="h-3.5 w-3.5 text-[#e5c57a]" />
              <span>{lang === 'ar' ? 'EN' : 'عربي'}</span>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={t('تبديل المظهر', 'Toggle theme')}
              className="ios-glass-subtle flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-full opacity-85 hover:opacity-100"
            >
              {theme === 'dark' ? (
                <Sun className="h-3.5 w-3.5 text-[#e5c57a]" />
              ) : (
                <Moon className="h-3.5 w-3.5" />
              )}
            </button>

            <button
              type="button"
              onClick={onCreate}
              className="hidden h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-[linear-gradient(180deg,#f5dc97_0%,#dbb054_100%)] px-4 text-xs font-semibold text-[#171206] shadow-[0_8px_24px_-8px_rgba(232,196,111,0.55)] whitespace-nowrap transition-transform hover:scale-[1.02] sm:inline-flex"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('إنشاء تجربة', 'Create')}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile iOS 26 Floating Liquid Glass Bottom Navigation */}
      {showBottomBar && (
        <nav
          aria-label={t('شريط التنقل السفلي', 'Bottom navigation')}
          className="lumora-bottom-nav fixed inset-x-0 bottom-0 z-40 px-3 pb-safe md:hidden"
        >
          <div className="ios-glass-modal mx-auto grid max-w-md grid-cols-5 items-center rounded-[26px] border border-white/15 px-1.5 py-1.5 shadow-[0_18px_46px_-10px_rgba(0,0,0,0.65)]">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = active === item.key;
              const isCreate = item.key === 'create';

              if (isCreate) {
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={item.action}
                    aria-label={item.label}
                    className="flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5"
                  >
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[linear-gradient(180deg,#f6dc95_0%,#d7aa4d_100%)] text-[#171206] shadow-[0_6px_18px_rgba(232,196,111,0.45)]">
                      <Icon className="h-4.5 w-4.5 stroke-[2.2]" />
                    </span>
                    <span className="text-[10px] font-medium leading-none opacity-80">
                      {t('إنشاء', 'Create')}
                    </span>
                  </button>
                );
              }

              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={item.action}
                  aria-current={isActive ? 'page' : undefined}
                  className={`flex min-h-[44px] cursor-pointer flex-col items-center justify-center gap-0.5 rounded-2xl transition-colors ${
                    isActive ? 'text-[#e5c57a]' : 'opacity-65 hover:opacity-100'
                  }`}
                >
                  <Icon className="h-4.5 w-4.5" />
                  <span className="max-w-full truncate px-0.5 text-[10px] font-medium leading-none">
                    {item.key === 'experiences'
                      ? t('تجاربي', 'Saved')
                      : item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </>
  );
}
