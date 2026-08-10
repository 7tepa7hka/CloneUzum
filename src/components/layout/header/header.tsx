import { cookies } from "next/headers";
import { auth } from "@/auth";
import { getCategoryTree, getFeaturedCategories } from "@/lib/data/categories";
import { getCities, DEFAULT_CITY_SLUG } from "@/lib/data/cities";
import { LOCALES, DEFAULT_LOCALE, LOCALE_COOKIE_NAME, type Locale } from "@/i18n/config";
import { CITY_COOKIE_NAME } from "@/constants/cookies";
import { TopBar } from "./top-bar";
import { MainBar } from "./main-bar";
import { QuickNav } from "./quick-nav";

export async function Header() {
  const cookieStore = await cookies();
  const localeCookie = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
  const locale: Locale = LOCALES.includes(localeCookie as Locale) ? (localeCookie as Locale) : DEFAULT_LOCALE;
  const citySlug = cookieStore.get(CITY_COOKIE_NAME)?.value ?? DEFAULT_CITY_SLUG;

  const [session, categoryTree, featuredCategories, cities] = await Promise.all([
    auth(),
    getCategoryTree(locale),
    getFeaturedCategories(locale),
    getCities(locale),
  ]);

  const currentCity = cities.find((c) => c.slug === citySlug) ?? cities[0] ?? null;

  return (
    <header className="sticky top-0 z-40 bg-white">
      <TopBar cities={cities} currentCity={currentCity} locale={locale} />
      <MainBar categories={categoryTree} isAuthenticated={!!session?.user} userName={session?.user?.name ?? null} />
      <div className="hidden lg:block">
        <QuickNav categories={featuredCategories} />
      </div>
    </header>
  );
}
