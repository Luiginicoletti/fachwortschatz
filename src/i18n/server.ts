import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from "./types";

/**
 * Reads the active UI/content locale from the `fw_locale` cookie in RSC or Route Handlers.
 * Safely falls back to DEFAULT_LOCALE ("pt") when invoked outside a request scope.
 */
export async function getServerLocale(): Promise<Locale> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(LOCALE_COOKIE)?.value;
    if (isLocale(raw)) {
      return raw;
    }
  } catch {
    // Fallback safely during static generation or non-request contexts
  }

  return DEFAULT_LOCALE;
}

/**
 * Resolves locale for Route Handlers: checks `?locale=en|pt` query param first,
 * then falls back to the `fw_locale` cookie via `getServerLocale()`.
 */
export async function getRequestLocale(request?: Request): Promise<Locale> {
  if (request) {
    try {
      const { searchParams } = new URL(request.url);
      const param = searchParams.get("locale")?.trim().toLowerCase();
      if (isLocale(param)) {
        return param;
      }
    } catch {
      // Ignore malformed request URL and fall back to cookie
    }
  }

  return getServerLocale();
}
