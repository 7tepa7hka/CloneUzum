import { getRequestConfig } from "next-intl/server";
import { cookies } from "next/headers";
import { LOCALES, DEFAULT_LOCALE, LOCALE_COOKIE_NAME, type Locale } from "./config";

/**
 * Архитектурное решение: локаль хранится в cookie, а не в URL-префиксе
 * (/ru/..., /uz/...). Для маркетплейса с одной страной (UZS-only, п.1.4)
 * SEO-выгода от префиксов на разные языки одной и той же страны минимальна,
 * а cookie-подход сильно упрощает совместимость с RBAC-middleware
 * (src/middleware.ts) — не нужно два middleware сшивать в один matcher.
 */
export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const cookieLocale = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale: Locale = LOCALES.includes(cookieLocale as Locale) ? (cookieLocale as Locale) : DEFAULT_LOCALE;

  return {
    locale,
    messages: (await import(`../../messages/${locale}.json`)).default,
  };
});
