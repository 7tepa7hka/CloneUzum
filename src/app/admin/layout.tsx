import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { hasMinimumRole, ROLES } from "@/constants/roles";
import { AdminSidebarNav } from "@/components/admin/sidebar-nav";

/**
 * Middleware (src/middleware.ts) уже гарантирует роль >= MODERATOR на
 * префиксе /admin и точечно режет /admin/users, /admin/finance (ADMIN+) и
 * /admin/settings (SUPER_ADMIN) — здесь достаточно финальной проверки на
 * случай прямого вызова layout в тестах/сторибуке, без дублирования логики.
 */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user || !hasMinimumRole(session.user.role, ROLES.MODERATOR)) {
    redirect("/login?callbackUrl=/admin");
  }

  return (
    <div className="flex min-h-screen bg-[var(--color-ink-50)]">
      <aside className="hidden w-[260px] shrink-0 bg-[var(--color-ink-950)] lg:block">
        <AdminSidebarNav role={session.user.role} />
      </aside>
      <main className="min-w-0 flex-1 p-4 lg:p-6">{children}</main>
    </div>
  );
}
