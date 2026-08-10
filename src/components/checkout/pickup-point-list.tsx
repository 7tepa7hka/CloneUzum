import { cn } from "@/lib/utils";
import type { PickupPointMarker } from "./pickup-point-map";

interface WorkingHours {
  mon: string;
  sat?: string;
  sun?: string;
}

interface PickupPointListProps {
  points: (PickupPointMarker & { workingHours: WorkingHours })[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

export function PickupPointList({ points, selectedId, onSelect }: PickupPointListProps) {
  return (
    <div className="flex max-h-[320px] flex-col gap-2 overflow-y-auto pr-1">
      {points.map((point) => (
        <button
          key={point.id}
          type="button"
          onClick={() => onSelect(point.id)}
          className={cn(
            "flex flex-col gap-0.5 rounded-[var(--radius-sm)] border p-3 text-left transition-colors",
            point.id === selectedId ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)]" : "border-[var(--color-ink-200)] hover:border-[var(--color-ink-300)]"
          )}
        >
          <span className="text-[13px] font-semibold text-[var(--color-ink-900)]">{point.name}</span>
          <span className="text-[12px] text-[var(--color-ink-600)]">{point.address}</span>
          <span className="text-[11px] text-[var(--color-ink-400)]">Пн–Пт: {point.workingHours.mon}</span>
        </button>
      ))}
    </div>
  );
}
