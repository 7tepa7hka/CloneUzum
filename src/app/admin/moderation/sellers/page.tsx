import type { Metadata } from "next";
import { Store } from "lucide-react";
import { getPendingSellers } from "@/lib/data/admin";
import { SellerModerationCard } from "@/components/admin/seller-moderation-card";

export const metadata: Metadata = { title: "Заявки продавцов" };

export default async function SellerModerationPage() {
  const sellers = await getPendingSellers();

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Заявки продавцов ({sellers.length})</h1>

      {sellers.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-ink-200)] bg-white py-16 text-center">
          <Store className="size-8 text-[var(--color-ink-300)]" />
          <p className="text-sm text-[var(--color-ink-500)]">Новых заявок нет</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {sellers.map((seller) => (
            <SellerModerationCard
              key={seller.id}
              id={seller.id}
              companyName={seller.companyName}
              inn={seller.inn}
              contactPhone={seller.contactPhone}
              contactEmail={seller.contactEmail}
              legalAddress={seller.legalAddress}
              description={seller.description}
              documents={seller.documents}
              createdAt={seller.createdAt}
            />
          ))}
        </div>
      )}
    </div>
  );
}
