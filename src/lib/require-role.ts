import { auth } from "@/auth";
import { hasMinimumRole, ROLES, type AppRole } from "@/constants/roles";

export interface AuthorizedUser {
  id: string;
  role: AppRole;
}

/**
 * Единая точка "получить пользователя, если у него достаточно прав" для
 * всех Server Actions админки/модерации. Раньше каждый *.actions.ts файл
 * определял собственную копию requireModerator/requireAdmin/requireSuperAdmin
 * — пять идентичных функций с одинаковой логикой, разъезжавшихся при
 * малейшей правке одной из них.
 */
async function requireRole(minRole: AppRole): Promise<AuthorizedUser | null> {
  const session = await auth();
  if (!session?.user || !hasMinimumRole(session.user.role, minRole)) {
    return null;
  }
  return { id: session.user.id, role: session.user.role };
}

export const requireModerator = () => requireRole(ROLES.MODERATOR);
export const requireAdmin = () => requireRole(ROLES.ADMIN);
export const requireSuperAdmin = () => requireRole(ROLES.SUPER_ADMIN);
