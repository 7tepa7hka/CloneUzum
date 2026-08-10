import { redirect } from "next/navigation";
import { Clock, XCircle } from "lucide-react";
import { auth } from "@/auth";
import { getSellerProfileByUserId } from "@/lib/data/seller";
import { SellerSidebarNav } from "@/components/seller/sidebar-nav";
import { SellerMobileHeader } from "@/components/seller/mobile-header";

/**
 * Отдельный chrome без публичного Header/Footer — кабинет продавца это
 * рабочий инструмент, а не часть покупательской витрины (см. архитектурную
 * правку из Фазы 2). Middleware уже гарантирует role >= SELLER на этом
 * префиксе; здесь дополнительно гейтим по статусу самой заявки.
 */
export default async function SellerLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login?callbackUrl=/seller");

  const profile = await getSellerProfileByUserId(session.user.id);
  if (!profile) redirect("/become-seller");

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-ink-50)] lg:flex-row">
      <SellerMobileHeader companyName={profile.companyName} />

      <aside className="hidden w-[240px] shrink-0 border-r border-[var(--color-ink-100)] bg-white lg:block">
        <SellerSidebarNav companyName={profile.companyName} />
      </aside>

      <main className="min-w-0 flex-1 p-4 lg:p-6">
        {profile.status === "PENDING" && (
          <div className="mb-4 flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-warning-500)]/30 bg-[var(--color-warning-50)] p-3.5 text-[13px] text-[var(--color-warning-500)]">
            <Clock className="size-4 shrink-0" />
            Ваша заявка на рассмотрении. Полный функционал кабинета откроется после одобрения (обычно 1-2 рабочих дня).
          </div>
        )}
        {profile.status === "REJECTED" && (
          <div className="mb-4 flex items-center gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-danger-500)]/30 bg-[var(--color-danger-50)] p-3.5 text-[13px] text-[var(--color-danger-500)]">
            <XCircle className="size-4 shrink-0" />
            Заявка отклонена. {profile.rejectionReason ?? "Свяжитесь с поддержкой для уточнения причины."}
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
