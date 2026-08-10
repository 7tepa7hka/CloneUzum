import type { Metadata } from "next";
import { getAllUsers } from "@/lib/data/admin";
import { UserRow } from "@/components/admin/user-row";
import { CatalogPagination } from "@/components/catalog/pagination";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = { title: "Пользователи" };

interface PageProps {
  searchParams: Promise<{ page?: string; q?: string }>;
}

export default async function AdminUsersPage({ searchParams }: PageProps) {
  const { page: pageParam, q } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { users, total, totalPages } = await getAllUsers(page, 30, q);

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Пользователи ({total})</h1>

      <form className="mb-4 max-w-sm">
        <Input name="q" defaultValue={q} placeholder="Поиск по имени, телефону, email" />
      </form>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white">
        {users.map((user) => (
          <UserRow key={user.id} id={user.id} name={user.name} phone={user.phone} email={user.email} role={user.role} status={user.status} createdAt={user.createdAt} />
        ))}
      </div>

      <CatalogPagination currentPage={page} totalPages={totalPages} buildHref={(p) => `/admin/users?page=${p}${q ? `&q=${q}` : ""}`} />
    </div>
  );
}
