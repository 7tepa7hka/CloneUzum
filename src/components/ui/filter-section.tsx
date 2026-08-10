"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

export function FilterSection({ title, children, defaultOpen = true }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <Accordion.Root type="single" collapsible defaultValue={defaultOpen ? "item" : undefined}>
      <Accordion.Item value="item" className="border-b border-[var(--color-ink-100)] py-3 last:border-none">
        <Accordion.Header>
          <Accordion.Trigger className="group flex w-full items-center justify-between text-[13px] font-semibold text-[var(--color-ink-900)]">
            {title}
            <ChevronDown className="size-3.5 text-[var(--color-ink-400)] transition-transform group-data-[state=open]:rotate-180" />
          </Accordion.Trigger>
        </Accordion.Header>
        <Accordion.Content className="overflow-hidden pt-2.5 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0">
          {children}
        </Accordion.Content>
      </Accordion.Item>
    </Accordion.Root>
  );
}
