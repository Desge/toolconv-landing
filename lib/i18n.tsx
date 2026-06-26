"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import type { Locale } from "./locale";
import { DEFAULT_LOCALE } from "./locale";

type TranslationMap = Record<string, string>;

interface I18nContextValue {
  locale: Locale;
  t: (key: string, fallback?: string) => string;
  setLocale: (locale: Locale) => void;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  t: (key) => key,
  setLocale: () => {},
});

export function I18nProvider({
  children,
  initialLocale,
  initialTranslations,
}: {
  children: React.ReactNode;
  initialLocale: Locale;
  initialTranslations: TranslationMap;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const [translations, setTranslations] = useState<TranslationMap>(initialTranslations);

  const t = useCallback(
    (key: string, fallback?: string) => translations[key] || fallback || key,
    [translations]
  );

  const setLocale = useCallback(async (newLocale: Locale) => {
    try {
      const res = await fetch(`/messages/${newLocale}.json`);
      if (res.ok) {
        const data = await res.json();
        setTranslations(data);
        setLocaleState(newLocale);
        document.cookie = `locale=${newLocale};path=/;max-age=31536000;SameSite=Lax`;
      }
    } catch {
      // fallback: keep current translations
    }
  }, []);

  return React.createElement(
    I18nContext.Provider,
    { value: { locale, t, setLocale } },
    children
  );
}

export function useI18n() {
  return useContext(I18nContext);
}

// Theme hook
export function useTheme() {
  const [dark, setDark] = useState(true);

  useEffect(() => {
    const saved = localStorage.getItem("theme");
    const isDark = saved ? saved === "dark" : true;
    setDark(isDark);
    document.documentElement.classList.toggle("dark", isDark);
  }, []);

  const toggle = useCallback(() => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    localStorage.setItem("theme", next ? "dark" : "light");
  }, [dark]);

  return { dark, toggle };
}
