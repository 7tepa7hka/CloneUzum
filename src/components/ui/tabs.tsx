"use client";

import * as TabsPrimitive from "@radix-ui/react-tabs";
import { cn } from "@/lib/utils";

export const Tabs = TabsPrimitive.Root;

export function TabsList({ className, ...props }: React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>) {
  return (
    <TabsPrimitive.List
      className={cn("flex items-center gap-1 border-b border-[var(--color-ink-100)]", className)}
      {...props}
    />
  );
}

export function TabsTrigger({ className, ...props }: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>) {
  return (
    <TabsPrimitive.Trigger
      className={cn(
        "relative px-4 py-3 text-sm font-medium text-[var(--color-ink-500)] transition-colors",
        "data-[state=active]:text-[var(--color-ink-900)]",
        "after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-[var(--color-brand-500)] after:opacity-0 data-[state=active]:after:opacity-100",
        className
      )}
      {...props}
    />
  );
}

export function TabsContent({ className, ...props }: React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>) {
  return <TabsPrimitive.Content className={cn("py-5 focus:outline-none", className)} {...props} />;
}
