import { Banknote, CreditCard, Landmark, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";

export type PaymentMethodValue = "CASH_ON_DELIVERY" | "CARD_ON_DELIVERY" | "CLICK" | "PAYME" | "UZUM_BANK" | "INSTALLMENT";

const METHODS: Array<{ value: PaymentMethodValue; label: string; description: string; icon: React.ComponentType<{ className?: string }> }> = [
  { value: "CASH_ON_DELIVERY", label: "Наличными при получении", description: "Оплата курьеру или в ПВЗ", icon: Banknote },
  { value: "CARD_ON_DELIVERY", label: "Картой при получении", description: "Терминал у курьера или в ПВЗ", icon: CreditCard },
  { value: "CLICK", label: "Click", description: "Онлайн-оплата картой", icon: Wallet },
  { value: "PAYME", label: "Payme", description: "Онлайн-оплата картой", icon: Wallet },
  { value: "UZUM_BANK", label: "Uzum Bank", description: "Онлайн-оплата картой", icon: Landmark },
  { value: "INSTALLMENT", label: "Рассрочка Uzum Nasiya", description: "Разделите платёж на месяцы", icon: Landmark },
];

interface PaymentMethodSelectorProps {
  value: PaymentMethodValue;
  onChange: (value: PaymentMethodValue) => void;
}

export function PaymentMethodSelector({ value, onChange }: PaymentMethodSelectorProps) {
  return (
    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {METHODS.map((method) => {
        const Icon = method.icon;
        const isSelected = value === method.value;
        return (
          <button
            key={method.value}
            type="button"
            onClick={() => onChange(method.value)}
            className={cn(
              "flex items-center gap-3 rounded-[var(--radius-sm)] border p-3 text-left transition-colors",
              isSelected ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)]" : "border-[var(--color-ink-200)] hover:border-[var(--color-ink-300)]"
            )}
          >
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-full",
                isSelected ? "bg-[var(--color-brand-500)] text-white" : "bg-[var(--color-ink-100)] text-[var(--color-ink-500)]"
              )}
            >
              <Icon className="size-4" />
            </span>
            <span>
              <span className="block text-[13px] font-medium text-[var(--color-ink-900)]">{method.label}</span>
              <span className="block text-[11px] text-[var(--color-ink-500)]">{method.description}</span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
