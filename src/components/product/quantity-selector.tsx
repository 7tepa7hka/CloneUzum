"use client";

import { Minus, Plus } from "lucide-react";

interface QuantitySelectorProps {
  value: number;
  max: number;
  onChange: (value: number) => void;
}

export function QuantitySelector({ value, max, onChange }: QuantitySelectorProps) {
  return (
    <div className="flex h-10 items-center rounded-[var(--radius-sm)] border border-[var(--color-ink-200)]">
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={value <= 1}
        className="flex h-full w-9 items-center justify-center text-[var(--color-ink-600)] disabled:opacity-30"
        aria-label="Уменьшить количество"
      >
        <Minus className="size-3.5" />
      </button>
      <span className="w-8 text-center text-sm font-medium tabular-nums">{value}</span>
      <button
        type="button"
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={value >= max}
        className="flex h-full w-9 items-center justify-center text-[var(--color-ink-600)] disabled:opacity-30"
        aria-label="Увеличить количество"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
