export const LOCALES = ["ru", "uz", "en"] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = "ru";

export const LOCALE_LABELS: Record<Locale, { label: string; flag: string }> = {
  ru: { label: "Русский", flag: "🇷🇺" },
  uz: { label: "O'zbek", flag: "🇺🇿" },
  en: { label: "English", flag: "🇬🇧" },
};

export const LOCALE_COOKIE_NAME = "NEXT_LOCALE";
