"use client";

import Link from "next/link";
import { MapPin, ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import type { CityOption } from "@/lib/data/cities";
import { CitySelector } from "./city-selector";
import { LocaleSwitcher } from "./locale-switcher";
import type { Locale } from "@/i18n/config";

interface TopBarProps {
  cities: CityOption[];
  currentCity: CityOption | null;
  locale: Locale;
}

export function TopBar({ cities, currentCity, locale }: TopBarProps) {
  const t = useTranslations("header");

  return (
    <div className="hidden border-b border-[var(--color-ink-100)] bg-[var(--color-ink-50)] lg:block">
      <div className="container-page flex h-9 items-center justify-between text-[13px] text-[var(--color-ink-600)]">
        <CitySelector cities={cities} currentCity={currentCity}>
          <button className="flex items-center gap-1 transition-colors hover:text-[var(--color-brand-500)]">
            <MapPin className="size-3.5" />
            <span>
              {t("deliveryTo")} <span className="font-medium text-[var(--color-ink-800)]">{currentCity?.name ?? t("selectCity")}</span>
            </span>
            <ChevronDown className="size-3" />
          </button>
        </CitySelector>

        <nav className="flex items-center gap-5">
          <Link href="/help" className="hover:text-[var(--color-brand-500)]">
            {t("helpCenter")}
          </Link>
          <Link href="/account/orders/track" className="hover:text-[var(--color-brand-500)]">
            {t("trackOrder")}
          </Link>
          <Link href="/become-seller" className="font-medium hover:text-[var(--color-brand-500)]">
            {t("becomeSeller")}
          </Link>
          <LocaleSwitcher currentLocale={locale} />
        </nav>
      </div>
    </div>
  );
}
