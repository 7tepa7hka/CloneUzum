import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        "h-10 w-full rounded-[var(--radius-sm)] border bg-white px-3 text-sm text-[var(--color-ink-900)] placeholder:text-[var(--color-ink-400)] transition-colors",
        "border-[var(--color-ink-200)] focus:border-[var(--color-brand-500)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-100)]",
        error && "border-[var(--color-danger-500)] focus:border-[var(--color-danger-500)] focus:ring-[var(--color-danger-50)]",
        "disabled:bg-[var(--color-ink-50)] disabled:text-[var(--color-ink-400)]",
        className
      )}
      {...props}
    />
  )
);
Input.displayName = "Input";
