"use client";

import * as React from "react";
import Link from "next/link";
import { Menu, ChevronDown, User, HelpCircle, Store, MapPin } from "lucide-react";
import * as Accordion from "@radix-ui/react-accordion";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import type { CategoryNode } from "@/lib/data/categories";

interface MobileMenuTriggerProps {
  categories: CategoryNode[];
  isAuthenticated: boolean;
}

export function MobileMenuTrigger({ categories, isAuthenticated }: MobileMenuTriggerProps) {
  const [open, setOpen] = React.useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button
          aria-label="Открыть меню"
          className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-ink-700)] hover:bg-[var(--color-ink-100)]"
        >
          <Menu className="size-6" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" title="Меню">
        <div className="flex flex-col">
          <div className="flex flex-col gap-1 p-3">
            <Link
              href={isAuthenticated ? "/account" : "/login"}
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm font-medium text-[var(--color-ink-900)] hover:bg-[var(--color-ink-50)]"
            >
              <User className="size-[18px] text-[var(--color-brand-500)]" />
              {isAuthenticated ? "Мой профиль" : "Войти или зарегистрироваться"}
            </Link>
            <Link
              href="/become-seller"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm text-[var(--color-ink-800)] hover:bg-[var(--color-ink-50)]"
            >
              <Store className="size-[18px] text-[var(--color-ink-500)]" />
              Стать продавцом
            </Link>
            <Link
              href="/help"
              onClick={() => setOpen(false)}
              className="flex items-center gap-3 rounded-[var(--radius-sm)] px-3 py-2.5 text-sm text-[var(--color-ink-800)] hover:bg-[var(--color-ink-50)]"
            >
              <HelpCircle className="size-[18px] text-[var(--color-ink-500)]" />
              Помощь
            </Link>
          </div>

          <Separator />

          <Accordion.Root type="multiple" className="flex flex-col p-3">
            {categories.map((category) => (
              <Accordion.Item key={category.id} value={category.id} className="border-b border-[var(--color-ink-100)] last:border-none">
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full items-center justify-between py-3 text-left text-sm font-medium text-[var(--color-ink-900)]">
                    <Link
                      href={`/catalog/${category.slug}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setOpen(false);
                      }}
                      className="flex-1"
                    >
                      {category.name}
                    </Link>
                    {category.children.length > 0 && (
                      <ChevronDown className="size-4 shrink-0 text-[var(--color-ink-400)] transition-transform group-data-[state=open]:rotate-180" />
                    )}
                  </Accordion.Trigger>
                </Accordion.Header>
                {category.children.length > 0 && (
                  <Accordion.Content className="overflow-hidden pb-2 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0">
                    <ul className="flex flex-col gap-0.5 pl-3">
                      {category.children.map((sub) => (
                        <li key={sub.id}>
                          <Link
                            href={`/catalog/${category.slug}/${sub.slug}`}
                            onClick={() => setOpen(false)}
                            className="block rounded-[var(--radius-xs)] px-2 py-2 text-[13px] text-[var(--color-ink-600)] hover:bg-[var(--color-ink-50)]"
                          >
                            {sub.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </Accordion.Content>
                )}
              </Accordion.Item>
            ))}
          </Accordion.Root>

          <Separator />

          <Link
            href="/delivery-info"
            onClick={() => setOpen(false)}
            className="flex items-center gap-3 p-3 px-6 text-sm text-[var(--color-ink-600)]"
          >
            <MapPin className="size-4" /> Доставка и оплата
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
