import type { Metadata } from "next";
import { Wallet } from "lucide-react";
import { getPendingPayouts } from "@/lib/data/admin";
import { PayoutCard } from "@/components/admin/payout-card";

export const metadata: Metadata = { title: "Финансы платформы" };

export default async function AdminFinancePage() {
  const payouts = await getPendingPayouts();

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Заявки на выплату ({payouts.length})</h1>

      {payouts.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-ink-200)] bg-white py-16 text-center">
          <Wallet className="size-8 text-[var(--color-ink-300)]" />
          <p className="text-sm text-[var(--color-ink-500)]">Нет заявок, ожидающих обработки</p>
        </div>
      ) : (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white">
          {payouts.map((payout) => (
            <PayoutCard
              key={payout.id}
              id={payout.id}
              sellerName={payout.seller.companyName}
              amount={Number(payout.amount)}
              sellerBalance={Number(payout.seller.balance)}
              requisites={payout.requisites as { cardNumber: string; cardHolder: string }}
              createdAt={payout.createdAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}
