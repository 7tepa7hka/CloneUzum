import type { Metadata } from "next";
import { auth } from "@/auth";
import { ProfileForm } from "@/components/account/profile-form";

export const metadata: Metadata = { title: "Мой профиль" };

export default async function AccountProfilePage() {
  const session = await auth();

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Мой профиль</h1>
      <ProfileForm initialName={session?.user.name ?? ""} initialEmail={session?.user.email ?? ""} phone={session?.user.phone ?? null} />
    </div>
  );
}
