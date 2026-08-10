"use client";

import * as React from "react";
import { Menu } from "lucide-react";
import { Sheet, SheetTrigger, SheetContent } from "@/components/ui/sheet";
import { SellerSidebarNav } from "./sidebar-nav";
import { Logo } from "@/components/layout/logo";

export function SellerMobileHeader({ companyName }: { companyName: string }) {
  const [open, setOpen] = React.useState(false);

  return (
    <div className="flex items-center justify-between border-b border-[var(--color-ink-100)] bg-white p-3 lg:hidden">
      <Logo />
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <button aria-label="Меню кабинета продавца" className="flex size-9 items-center justify-center rounded-[var(--radius-sm)] hover:bg-[var(--color-ink-100)]">
            <Menu className="size-5" />
          </button>
        </SheetTrigger>
        <SheetContent side="left" title="Меню">
          <div onClick={() => setOpen(false)}>
            <SellerSidebarNav companyName={companyName} />
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
