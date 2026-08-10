import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/auth.config";
import {
  hasMinimumRole,
  ROUTE_ACCESS,
  SUPER_ADMIN_ONLY_PREFIXES,
  ADMIN_ONLY_PREFIXES,
  ROLES,
} from "@/constants/roles";

// Важно: здесь используется NextAuth(authConfig) — облегчённая edge-версия
// без Prisma/провайдеров, а НЕ auth из "@/auth". Middleware выполняется в
// Next.js Edge Runtime, куда полная конфигурация (Prisma Client, bcryptjs)
// не грузится в принципе — раньше это приводило к падению на ровном месте
// при любом заходе на сайт (см. комментарий в src/auth.config.ts).
const { auth } = NextAuth(authConfig);

/**
 * Единая точка RBAC для всего приложения (п.11: "Middleware + RBAC на
 * каждый route"). Логика страницы никогда не должна сама решать "пускать
 * или нет" — она получает уже авторизованный запрос или сюда не долетает.
 */
export default auth((req) => {
  const { pathname } = req.nextUrl;
  const session = req.auth;

  const matchedGroup = ROUTE_ACCESS.find((entry) => pathname.startsWith(entry.prefix));
  if (!matchedGroup) {
    return NextResponse.next();
  }

  if (!session?.user) {
    const loginUrl = new URL("/login", req.nextUrl.origin);
    loginUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (session.user.status === "BLOCKED") {
    return NextResponse.redirect(new URL("/account/blocked", req.nextUrl.origin));
  }

  // Точечные проверки внутри /admin, которые строже базового MODERATOR
  if (SUPER_ADMIN_ONLY_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    if (!hasMinimumRole(session.user.role, ROLES.SUPER_ADMIN)) {
      return NextResponse.redirect(new URL("/admin", req.nextUrl.origin));
    }
  } else if (ADMIN_ONLY_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    if (!hasMinimumRole(session.user.role, ROLES.ADMIN)) {
      return NextResponse.redirect(new URL("/admin", req.nextUrl.origin));
    }
  } else if (!hasMinimumRole(session.user.role, matchedGroup.role)) {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    /*
     * Не запускаем middleware на статике/картинках/next-internals — это
     * лишняя работа на каждый запрос ассетов.
     */
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp)$).*)",
  ],
};
