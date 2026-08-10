import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

/**
 * Prisma JSON columns (name, title, question, answer, etc.) store localized
 * text as `{ ru: string; uz: string; en: string }`. This helper safely picks
 * the requested locale with a guaranteed string fallback so callers never
 * end up with `string | undefined` (relevant because `noUncheckedIndexedAccess`
 * is enabled in tsconfig.json).
 */
export function pickLocaleText(
  value: unknown,
  locale: Locale = DEFAULT_LOCALE,
  fallback = ""
): string {
  if (value == null || typeof value !== "object") return fallback;
  const record = value as Record<string, unknown>;
  const picked = record[locale];
  if (typeof picked === "string" && picked.length > 0) return picked;
  const ru = record[DEFAULT_LOCALE];
  if (typeof ru === "string" && ru.length > 0) return ru;
  return fallback;
}
