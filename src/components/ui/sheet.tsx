"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const Sheet = DialogPrimitive.Root;
export const SheetTrigger = DialogPrimitive.Trigger;
export const SheetClose = DialogPrimitive.Close;

const sheetVariants = cva(
  "fixed z-50 bg-white shadow-[var(--shadow-popover)] transition-transform duration-300 ease-out flex flex-col",
  {
    variants: {
      side: {
        left: "inset-y-0 left-0 h-full w-[85vw] max-w-[360px] data-[state=closed]:-translate-x-full",
        right: "inset-y-0 right-0 h-full w-[85vw] max-w-[360px] data-[state=closed]:translate-x-full",
        bottom: "inset-x-0 bottom-0 max-h-[88vh] rounded-t-[var(--radius-lg)] data-[state=closed]:translate-y-full",
      },
    },
    defaultVariants: { side: "right" },
  }
);

interface SheetContentProps
  extends React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>,
    VariantProps<typeof sheetVariants> {
  title: string;
}

export const SheetContent = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Content>, SheetContentProps>(
  ({ className, side, title, children, ...props }, ref) => (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[var(--color-ink-950)]/40 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0" />
      <DialogPrimitive.Content ref={ref} className={cn(sheetVariants({ side }), className)} {...props}>
        <div className="flex items-center justify-between border-b border-[var(--color-ink-100)] px-4 py-3">
          <DialogPrimitive.Title className="text-base font-semibold text-[var(--color-ink-900)]">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Close className="rounded-full p-1.5 text-[var(--color-ink-500)] hover:bg-[var(--color-ink-100)]">
            <X className="size-4" />
            <span className="sr-only">Закрыть</span>
          </DialogPrimitive.Close>
        </div>
        <div className="flex-1 overflow-y-auto">{children}</div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  )
);
SheetContent.displayName = "SheetContent";
