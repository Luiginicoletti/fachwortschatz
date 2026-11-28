export type Locale = "pt" | "en";

export const DEFAULT_LOCALE: Locale = "pt";

export const SUPPORTED_LOCALES = ["pt", "en"] as const;

export const LOCALE_COOKIE = "fw_locale";

export function isLocale(v: unknown): v is Locale {
  return v === "pt" || v === "en";
}

export function resolveLocale(
  v: unknown,
  fallback: Locale = DEFAULT_LOCALE,
): Locale {
  return isLocale(v) ? v : fallback;
}
