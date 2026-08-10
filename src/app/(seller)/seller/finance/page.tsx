import type { Metadata } from "next";
import { Wallet, TrendingUp, TrendingDown } from "lucide-react";
import { auth } from "@/auth";
import { getSellerProfileByUserId, getSellerTransactions } from "@/lib/data/seller";
import { PayoutRequestDialog } from "@/components/seller/payout-request-dialog";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Финансы" };

const TYPE_LABELS: Record<string, string> = {
  sale: "Продажа",
  commission: "Комиссия платформы",
  payout: "Выплата",
  refund: "Возврат",
};

export default async function SellerFinancePage() {
  const session = await auth();
  const profile = await getSellerProfileByUserId(session!.user.id);
  if (!profile) return null;

  const { transactions } = await getSellerTransactions(profile.id);

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Финансы</h1>

      <div className="mb-5 flex flex-col items-start justify-between gap-4 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-full bg-[var(--color-brand-50)] text-[var(--color-brand-500)]">
            <Wallet className="size-5" />
          </span>
          <div>
            <p className="text-[12px] text-[var(--color-ink-500)]">Доступный баланс</p>
            <p className="text-[22px] font-bold text-[var(--color-ink-900)]">{formatPrice(profile.balance)}</p>
          </div>
        </div>
        <PayoutRequestDialog availableBalance={Number(profile.balance)} />
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white">
        <h2 className="border-b border-[var(--color-ink-100)] p-4 text-[14px] font-bold text-[var(--color-ink-900)]">История операций</h2>
        {transactions.length === 0 ? (
          <p className="p-6 text-center text-sm text-[var(--color-ink-400)]">Операций пока нет</p>
        ) : (
          <div>
            {transactions.map((tx) => {
              const isPositive = tx.type === "sale";
              return (
                <div key={tx.id} className="flex items-center gap-3 border-b border-[var(--color-ink-100)] p-3.5 last:border-none">
                  <span className={`flex size-8 shrink-0 items-center justify-center rounded-full ${isPositive ? "bg-[var(--color-success-50)] text-[var(--color-success-600)]" : "bg-[var(--color-ink-100)] text-[var(--color-ink-500)]"}`}>
                    {isPositive ? <TrendingUp className="size-4" /> : <TrendingDown className="size-4" />}
                  </span>
                  <div className="flex-1">
                    <p className="text-[13px] font-medium text-[var(--color-ink-900)]">{TYPE_LABELS[tx.type] ?? tx.type}</p>
                    <p className="text-[11px] text-[var(--color-ink-400)]">
                      {new Date(tx.createdAt).toLocaleDateString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })}
                    </p>
                  </div>
                  <span className={`text-[13px] font-semibold ${isPositive ? "text-[var(--color-success-600)]" : "text-[var(--color-ink-700)]"}`}>
                    {isPositive ? "+" : "-"}{formatPrice(Math.abs(Number(tx.amount)))}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
