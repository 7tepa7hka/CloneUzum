"use client";

import * as React from "react";
import Link from "next/link";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Check } from "lucide-react";
import type { CityOption } from "@/lib/data/cities";

interface CitySelectorProps {
  cities: CityOption[];
  currentCity: CityOption | null;
  children: React.ReactNode;
}

/**
 * Выбор города влияет на доступность пункта выдачи и сроки доставки
 * (п.5.5). Сам выбор сохраняется в cookie через API route /api/city — здесь
 * только UI; серверная логика выставления cookie тривиальна и переиспользует
 * тот же паттерн, что setLocale (см. src/actions/locale.actions.ts).
 */
export function CitySelector({ cities, currentCity, children }: CitySelectorProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{children}</DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="max-h-[320px] w-[260px] overflow-y-auto">
        {cities.map((city) => (
          <DropdownMenuItem key={city.id} asChild>
            <Link href={`/api/city?slug=${city.slug}`} className="justify-between">
              <span>{city.name}</span>
              {currentCity?.id === city.id && <Check className="size-4 text-[var(--color-brand-500)]" />}
            </Link>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
