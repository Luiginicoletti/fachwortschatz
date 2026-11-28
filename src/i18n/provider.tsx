"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  getDictionary,
  getEnumLabels,
  type Dictionary,
  type Locale,
  type LocalizedEnumLabels,
} from "./index";

export interface I18nContextValue {
  locale: Locale;
  t: Dictionary;
  enums: LocalizedEnumLabels;
  setLocale: (next: Locale) => void;
}

const I18nContext = createContext<I18nContextValue | null>(null);

const COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export interface I18nProviderProps {
  initialLocale?: Locale;
  children: ReactNode;
}

export function I18nProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: I18nProviderProps) {
  const router = useRouter();
  const [localeState, setLocaleState] = useState<{
    base: Locale;
    current: Locale;
  }>({ base: initialLocale, current: initialLocale });

  const locale =
    localeState.base === initialLocale ? localeState.current : initialLocale;

  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.lang = locale === "en" ? "en" : "pt-BR";
    }
  }, [locale]);

  const setLocale = useCallback(
    (next: Locale) => {
      if (typeof document !== "undefined") {
        document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=${COOKIE_MAX_AGE_SECONDS}; SameSite=Lax`;
        document.documentElement.lang = next === "en" ? "en" : "pt-BR";
      }

      setLocaleState({ base: initialLocale, current: next });
      router.refresh();
    },
    [initialLocale, router],
  );

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: getDictionary(locale),
      enums: getEnumLabels(locale),
      setLocale,
    }),
    [locale, setLocale],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

const FALLBACK_CONTEXT: I18nContextValue = {
  locale: DEFAULT_LOCALE,
  t: getDictionary(DEFAULT_LOCALE),
  enums: getEnumLabels(DEFAULT_LOCALE),
  setLocale: () => {},
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  return ctx ?? FALLBACK_CONTEXT;
}
