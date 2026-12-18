"use client";

import React, { createContext, useContext } from "react";
import type { Locale } from "./locale";
import { DEFAULT_LOCALE } from "./locale";

type TranslationMap = Record<string, string>;

interface I18nContextValue {
  locale: Locale;
  t: (key: string, fallback?: string) => string;
}

const I18nContext = createContext<I18nContextValue>({
  locale: DEFAULT_LOCALE,
  t: (key) => key,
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
  const t = (key: string, fallback?: string) => initialTranslations[key] || fallback || key;

  return React.createElement(
    I18nContext.Provider,
    { value: { locale: initialLocale, t } },
    children
  );
}

export function useI18n() {
  return useContext(I18nContext);
}
