import type { Metadata } from "next";
import { auth } from "@/auth";
import { getSellerProfileByUserId } from "@/lib/data/seller";
import { SellerSettingsForm } from "@/components/seller/settings-form";

export const metadata: Metadata = { title: "Настройки" };

export default async function SellerSettingsPage() {
  const session = await auth();
  const profile = await getSellerProfileByUserId(session!.user.id);
  if (!profile) return null;

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Настройки магазина</h1>
      <SellerSettingsForm
        initial={{
          companyName: profile.companyName,
          description: profile.description,
          contactPhone: profile.contactPhone,
          contactEmail: profile.contactEmail,
          companyLogo: profile.companyLogo,
        }}
      />
    </div>
  );
}
