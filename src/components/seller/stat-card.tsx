import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string;
  icon: LucideIcon;
  accent?: "brand" | "warning" | "success";
}

const ACCENT_CLASSES = {
  brand: "bg-[var(--color-brand-50)] text-[var(--color-brand-500)]",
  warning: "bg-[var(--color-warning-50)] text-[var(--color-warning-500)]",
  success: "bg-[var(--color-success-50)] text-[var(--color-success-600)]",
};

export function StatCard({ label, value, icon: Icon, accent = "brand" }: StatCardProps) {
  return (
    <div className="flex items-center gap-3 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white p-4">
      <span className={`flex size-10 shrink-0 items-center justify-center rounded-[var(--radius-sm)] ${ACCENT_CLASSES[accent]}`}>
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-[18px] font-bold leading-tight text-[var(--color-ink-900)]">{value}</p>
        <p className="text-[12px] text-[var(--color-ink-500)]">{label}</p>
      </div>
    </div>
  );
}
