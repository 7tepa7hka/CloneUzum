"use client";

import * as CheckboxPrimitive from "@radix-ui/react-checkbox";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface FilterCheckboxProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  count?: number;
}

export function FilterCheckbox({ checked, onCheckedChange, label, count }: FilterCheckboxProps) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 py-1.5 text-[13px] text-[var(--color-ink-700)]">
      <CheckboxPrimitive.Root
        checked={checked}
        onCheckedChange={(v) => onCheckedChange(v === true)}
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-[4px] border transition-colors",
          checked ? "border-[var(--color-brand-500)] bg-[var(--color-brand-500)]" : "border-[var(--color-ink-300)] bg-white"
        )}
      >
        <CheckboxPrimitive.Indicator>
          <Check className="size-3 text-white" strokeWidth={3} />
        </CheckboxPrimitive.Indicator>
      </CheckboxPrimitive.Root>
      <span className="flex-1 truncate">{label}</span>
      {count !== undefined && <span className="text-[var(--color-ink-400)]">{count}</span>}
    </label>
  );
}
