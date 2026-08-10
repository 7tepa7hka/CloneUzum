"use client";

import * as Accordion from "@radix-ui/react-accordion";
import { ChevronDown } from "lucide-react";

interface FaqAccordionProps {
  categories: Array<{
    id: string;
    name: string;
    items: Array<{ id: string; question: string; answer: string }>;
  }>;
}

export function FaqAccordion({ categories }: FaqAccordionProps) {
  return (
    <div className="flex flex-col gap-8">
      {categories.map((category) => (
        <div key={category.id}>
          <h2 className="mb-3 text-lg font-bold text-[var(--color-ink-900)]">{category.name}</h2>
          <Accordion.Root type="multiple" className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white">
            {category.items.map((item) => (
              <Accordion.Item key={item.id} value={item.id} className="border-b border-[var(--color-ink-100)] px-4 last:border-none">
                <Accordion.Header>
                  <Accordion.Trigger className="group flex w-full items-center justify-between py-3.5 text-left text-[13px] font-medium text-[var(--color-ink-900)]">
                    {item.question}
                    <ChevronDown className="size-4 shrink-0 text-[var(--color-ink-400)] transition-transform group-data-[state=open]:rotate-180" />
                  </Accordion.Trigger>
                </Accordion.Header>
                <Accordion.Content className="overflow-hidden pb-3.5 text-[13px] leading-relaxed text-[var(--color-ink-600)] data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0">
                  {item.answer}
                </Accordion.Content>
              </Accordion.Item>
            ))}
          </Accordion.Root>
        </div>
      ))}
    </div>
  );
}
