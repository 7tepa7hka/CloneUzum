import type { Metadata } from "next";
import { ScrollText } from "lucide-react";
import { getAuditLog } from "@/lib/data/admin";
import { CatalogPagination } from "@/components/catalog/pagination";

export const metadata: Metadata = { title: "Аудит-лог" };

const ACTION_LABELS: Record<string, string> = {
  "product.approve": "Одобрил товар",
  "product.reject": "Отклонил товар",
  "seller.approve": "Одобрил продавца",
  "seller.reject": "Отклонил продавца",
  "user.block": "Заблокировал пользователя",
  "user.unblock": "Разблокировал пользователя",
  "payout.approve": "Провёл выплату",
  "payout.reject": "Отклонил выплату",
  "settings.update": "Изменил настройки платформы",
};

interface PageProps {
  searchParams: Promise<{ page?: string }>;
}

export default async function AuditLogPage({ searchParams }: PageProps) {
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const { logs, total, totalPages } = await getAuditLog(page);

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Аудит-лог ({total})</h1>

      {logs.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-ink-200)] bg-white py-16 text-center">
          <ScrollText className="size-8 text-[var(--color-ink-300)]" />
          <p className="text-sm text-[var(--color-ink-500)]">Записей пока нет</p>
        </div>
      ) : (
        <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white">
          {logs.map((log) => (
            <div key={log.id} className="flex items-center gap-3 border-b border-[var(--color-ink-100)] p-3.5 last:border-none">
              <div className="flex-1">
                <p className="text-[13px] text-[var(--color-ink-800)]">
                  <span className="font-medium">{log.actor.name ?? log.actor.email}</span> — {ACTION_LABELS[log.action] ?? log.action}
                </p>
                <p className="text-[11px] text-[var(--color-ink-400)]">
                  {log.entityType} #{log.entityId.slice(-8)}
                </p>
              </div>
              <span className="shrink-0 text-[11px] text-[var(--color-ink-400)]">
                {new Date(log.createdAt).toLocaleString("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
              </span>
            </div>
          ))}
        </div>
      )}

      <CatalogPagination currentPage={page} totalPages={totalPages} buildHref={(p) => `/admin/audit-log?page=${p}`} />
    </div>
  );
}
