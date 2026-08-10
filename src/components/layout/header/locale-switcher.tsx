"use client";

import { useTransition } from "react";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { ChevronDown } from "lucide-react";
import { setLocale } from "@/actions/locale.actions";
import { LOCALES, LOCALE_LABELS, type Locale } from "@/i18n/config";

export function LocaleSwitcher({ currentLocale }: { currentLocale: Locale }) {
  const [isPending, startTransition] = useTransition();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          disabled={isPending}
          className="flex items-center gap-1 hover:text-[var(--color-brand-500)] disabled:opacity-50"
        >
          <span>{LOCALE_LABELS[currentLocale].flag}</span>
          <span className="uppercase">{currentLocale}</span>
          <ChevronDown className="size-3" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[140px]">
        {LOCALES.map((locale) => (
          <DropdownMenuItem
            key={locale}
            onSelect={() => startTransition(() => setLocale(locale))}
            className="justify-between"
          >
            <span className="flex items-center gap-2">
              <span>{LOCALE_LABELS[locale].flag}</span>
              {LOCALE_LABELS[locale].label}
            </span>
            {locale === currentLocale && <span className="size-1.5 rounded-full bg-[var(--color-brand-500)]" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
