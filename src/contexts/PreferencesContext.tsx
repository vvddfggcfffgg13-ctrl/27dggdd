import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

export type AppLanguage = 'ar' | 'en';
export type AppTheme = 'dark' | 'light';

interface PreferencesContextValue {
  lang: AppLanguage;
  theme: AppTheme;
  isRtl: boolean;
  isArabic: boolean;
  setLang: (lang: AppLanguage) => void;
  toggleLang: () => void;
  toggleLanguage: () => void;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
  t: (ar: string, en: string) => string;
}

const LANG_KEY = 'moments_lang';
const THEME_KEY = 'moments_theme';

const PreferencesContext = createContext<PreferencesContextValue | null>(null);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<AppLanguage>(() => {
    try {
      const saved = window.localStorage.getItem(LANG_KEY);
      return saved === 'en' ? 'en' : 'ar';
    } catch {
      return 'ar';
    }
  });

  const [theme, setThemeState] = useState<AppTheme>(() => {
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      return saved === 'light' ? 'light' : 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      window.localStorage.setItem(LANG_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  useEffect(() => {
    const html = document.documentElement;
    if (theme === 'dark') {
      html.classList.add('dark');
      html.classList.remove('theme-light');
    } else {
      html.classList.remove('dark');
      html.classList.add('theme-light');
    }
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  const setLang = useCallback((next: AppLanguage) => setLangState(next), []);
  const toggleLang = useCallback(
    () => setLangState((prev) => (prev === 'ar' ? 'en' : 'ar')),
    []
  );
  const setTheme = useCallback((next: AppTheme) => setThemeState(next), []);
  const toggleTheme = useCallback(
    () => setThemeState((prev) => (prev === 'dark' ? 'light' : 'dark')),
    []
  );
  const t = useCallback((ar: string, en: string) => (lang === 'ar' ? ar : en), [lang]);

  return (
    <PreferencesContext.Provider
      value={{
        lang,
        theme,
        isRtl: lang === 'ar',
        isArabic: lang === 'ar',
        setLang,
        toggleLang,
        toggleLanguage: toggleLang,
        setTheme,
        toggleTheme,
        t,
      }}
    >
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const ctx = useContext(PreferencesContext);
  if (!ctx) throw new Error('usePreferences must be used within PreferencesProvider');
  return ctx;
}
