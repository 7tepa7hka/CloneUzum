import type { NextAuthConfig } from "next-auth";

/**
 * Middleware (src/middleware.ts) всегда выполняется в Next.js Edge Runtime —
 * урезанном окружении без части Node.js API. Полная конфигурация в auth.ts
 * тянет за собой Prisma Client, bcryptjs и обращения к БД в providers —
 * ни то, ни другое не совместимо с Edge Runtime и раньше приводило к
 * непонятной ошибке "Cannot read properties of undefined (reading
 * 'charCodeAt')" при любом заходе на сайт (баг найден и исправлен).
 *
 * Здесь — только то, что нужно middleware, чтобы прочитать JWT и понять
 * роль/статус пользователя: без provider'ов (аутентификация в middleware
 * не происходит, только проверка уже существующей сессии) и без Prisma.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
    newUser: "/register",
    error: "/login",
  },
  providers: [],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // user.id is always present here: OAuth/Credentials sign-in populates it via our
        // authorize() callback, and database-strategy sign-in populates it via the adapter.
        // The upstream User type marks id optional, so we assert the real invariant.
        token.id = user.id as string;
        token.role = user.role;
        token.status = user.status;
        token.phone = user.phone;
        token.locale = user.locale;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.status = token.status;
      session.user.phone = token.phone;
      session.user.locale = token.locale;
      return session;
    },
  },
} satisfies NextAuthConfig;
