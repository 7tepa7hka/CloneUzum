export const ROLES = {
  GUEST: "GUEST",
  CUSTOMER: "CUSTOMER",
  SELLER: "SELLER",
  MODERATOR: "MODERATOR",
  ADMIN: "ADMIN",
  SUPER_ADMIN: "SUPER_ADMIN",
} as const;

export type AppRole = (typeof ROLES)[keyof typeof ROLES];

/**
 * Иерархия ролей для простых проверок "минимум эта роль" — используется
 * там, где достаточно одного уровня (например, доступ к /admin в целом).
 * Для более точных прав (конкретное действие) — см. PERMISSIONS ниже.
 */
const ROLE_LEVEL: Record<AppRole, number> = {
  GUEST: 0,
  CUSTOMER: 1,
  SELLER: 2,
  MODERATOR: 3,
  ADMIN: 4,
  SUPER_ADMIN: 5,
};

export function hasMinimumRole(userRole: AppRole, required: AppRole): boolean {
  return ROLE_LEVEL[userRole] >= ROLE_LEVEL[required];
}

/**
 * Маршруты, сгруппированные по route group, и минимальная роль для доступа.
 * middleware.ts использует эту карту, чтобы не хардкодить проверки внутри
 * каждой страницы отдельно (единая точка правды для RBAC п.3.2).
 */
export const ROUTE_ACCESS: Array<{ prefix: string; role: AppRole }> = [
  { prefix: "/admin", role: ROLES.MODERATOR }, // конкретные разделы внутри /admin далее сужаются точечно
  { prefix: "/seller", role: ROLES.SELLER },
  { prefix: "/account", role: ROLES.CUSTOMER },
];

/**
 * Точечные права внутри /admin, которые требуют выше чем MODERATOR
 * (управление другими админами, системные настройки — п.3.2: SUPER_ADMIN).
 *
 * Это единственный источник правды для контроля доступа — скрытие пункта
 * меню в AdminSidebarNav само по себе не защищает маршрут, если он не
 * перечислен здесь.
 */
export const SUPER_ADMIN_ONLY_PREFIXES = ["/admin/settings"];
export const ADMIN_ONLY_PREFIXES = ["/admin/users", "/admin/finance", "/admin/audit-log"];
