import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { TRANSLATIONS } from '../i18n/translations';

const STORAGE_KEY = '3bee-cell-lang';
const SUPPORTED_LANGS = ['ar', 'fr', 'en'];

const LanguageContext = createContext(null);

function getInitialLang() {
  if (typeof window === 'undefined') return 'ar';
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED_LANGS.includes(saved)) return saved;
  } catch {
    // Ignore storage access errors in restricted webviews
  }
  return 'ar';
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(getInitialLang);

  const isRtl = lang === 'ar';
  const dir = isRtl ? 'rtl' : 'ltr';

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('lang', lang);
    root.setAttribute('dir', dir);
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore
    }
  }, [lang, dir]);

  const setLang = useCallback((nextLang) => {
    if (SUPPORTED_LANGS.includes(nextLang)) {
      setLangState(nextLang);
    }
  }, []);

  const t = TRANSLATIONS[lang] || TRANSLATIONS.ar;

  return (
    <LanguageContext.Provider value={{ lang, setLang, isRtl, dir, t, supportedLangs: SUPPORTED_LANGS }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used inside a LanguageProvider.');
  }
  return ctx;
}
