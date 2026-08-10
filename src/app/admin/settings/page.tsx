import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { hasMinimumRole, ROLES } from "@/constants/roles";
import { prisma } from "@/lib/prisma";
import { PlatformSettingsForm } from "@/components/admin/platform-settings-form";

export const metadata: Metadata = { title: "Настройки платформы" };

export default async function AdminSettingsPage() {
  const session = await auth();
  if (!session?.user || !hasMinimumRole(session.user.role, ROLES.SUPER_ADMIN)) {
    redirect("/admin");
  }

  const settings = await prisma.platformSettings.findUnique({ where: { id: "singleton" } });

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Настройки платформы</h1>
      <PlatformSettingsForm
        initial={{
          siteName: settings?.siteName ?? "Bozor",
          contactEmail: settings?.contactEmail ?? "",
          contactPhone: settings?.contactPhone ?? "",
          defaultCommissionRate: settings?.defaultCommissionRate ?? 0.15,
          freeDeliveryThreshold: Number(settings?.freeDeliveryThreshold ?? 300000),
          autoApproveProducts: settings?.autoApproveProducts ?? false,
          autoApproveReviews: settings?.autoApproveReviews ?? false,
        }}
      />
    </div>
  );
}
