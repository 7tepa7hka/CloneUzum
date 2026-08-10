import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { verifyOtp, OtpInvalidError, OtpExpiredError, OtpTooManyAttemptsError } from "@/lib/otp";
import { verifyOtpSchema, loginWithEmailSchema } from "@/schemas/auth.schema";
import { verifyTelegramAuth, type TelegramAuthPayload } from "@/lib/telegram-auth";
import { authConfig } from "@/auth.config";

/**
 * Три способа входа, как того требует п.5.7 ТЗ:
 * 1) "phone-otp" — телефон + SMS-код (основной способ для рынка Узбекистана)
 * 2) "credentials" (email) — email + пароль
 * 3) Google OAuth. Telegram Login Widget подключается отдельным
 *    Credentials-провайдером ниже, так как next-auth не имеет для него
 *    встроенного провайдера — верификация идёт через hash из виджета.
 */
export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },

  providers: [
    Credentials({
      id: "phone-otp",
      name: "Телефон + SMS-код",
      credentials: {
        phone: { label: "Телефон", type: "text" },
        code: { label: "Код", type: "text" },
      },
      async authorize(raw) {
        const parsed = verifyOtpSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { phone, code } = parsed.data;

        try {
          await verifyOtp(phone, "login", code);
        } catch (err) {
          if (
            err instanceof OtpInvalidError ||
            err instanceof OtpExpiredError ||
            err instanceof OtpTooManyAttemptsError
          ) {
            return null;
          }
          throw err;
        }

        // Раздельные ветки вместо одного upsert с безусловным update —
        // это принципиально: нельзя писать status в update-объекте upsert,
        // потому что он применяется ДО проверки на BLOCKED ниже. Если бы
        // update слепо выставлял status: "ACTIVE", заблокированный
        // пользователь разблокировал бы себя простым повторным входом по
        // SMS-коду (эту дыру нашли и закрыли в процессе ревью).
        let user = await prisma.user.findUnique({ where: { phone } });

        if (!user) {
          user = await prisma.user.create({
            data: { phone, phoneVerified: new Date(), role: "CUSTOMER", status: "ACTIVE" },
          });
        } else if (user.status === "BLOCKED") {
          return null;
        } else if (user.status === "PENDING_VERIFICATION") {
          // Ровно тот случай, когда пользователь завершает регистрацию,
          // начатую в startRegistration() — переводим в ACTIVE один раз.
          user = await prisma.user.update({
            where: { id: user.id },
            data: { phoneVerified: new Date(), status: "ACTIVE" },
          });
        } else if (!user.phoneVerified) {
          user = await prisma.user.update({ where: { id: user.id }, data: { phoneVerified: new Date() } });
        }

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          locale: user.locale,
        };
      },
    }),

    Credentials({
      id: "credentials",
      name: "Email + пароль",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Пароль", type: "password" },
      },
      async authorize(raw) {
        const parsed = loginWithEmailSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await prisma.user.findUnique({ where: { email } });
        if (!user?.passwordHash) return null;
        if (user.status === "BLOCKED") return null;

        const valid = await bcrypt.compare(password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          locale: user.locale,
        };
      },
    }),

    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
      allowDangerousEmailAccountLinking: true,
    }),

    // Telegram Login Widget передаёт подписанный набор полей (id, first_name,
    // username, photo_url, auth_date, hash) — подпись проверяется прямо
    // здесь, внутри authorize(). Раньше это поле называлось verifiedPayload
    // и подразумевало, что клиент уже всё проверил — это было небезопасно:
    // клиент может прислать что угодно, доверять можно только результату
    // verifyTelegramAuth() на сервере.
    Credentials({
      id: "telegram",
      name: "Telegram",
      credentials: {
        id: { label: "id", type: "text" },
        first_name: { label: "first_name", type: "text" },
        last_name: { label: "last_name", type: "text" },
        username: { label: "username", type: "text" },
        photo_url: { label: "photo_url", type: "text" },
        auth_date: { label: "auth_date", type: "text" },
        hash: { label: "hash", type: "text" },
      },
      async authorize(raw) {
        if (!raw?.id || !raw?.hash || !raw?.auth_date) return null;

        const payload: TelegramAuthPayload = {
          id: Number(raw.id),
          first_name: String(raw.first_name ?? ""),
          last_name: raw.last_name ? String(raw.last_name) : undefined,
          username: raw.username ? String(raw.username) : undefined,
          photo_url: raw.photo_url ? String(raw.photo_url) : undefined,
          auth_date: Number(raw.auth_date),
          hash: String(raw.hash),
        };

        if (!verifyTelegramAuth(payload)) return null;

        const telegramEmail = `telegram_${payload.id}@uzum-clone.local`;
        const user = await prisma.user.upsert({
          where: { email: telegramEmail },
          update: {},
          create: {
            email: telegramEmail,
            name: payload.first_name,
            avatar: payload.photo_url,
            role: "CUSTOMER",
            status: "ACTIVE",
          },
        });

        if (user.status === "BLOCKED") return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          phone: user.phone,
          role: user.role,
          status: user.status,
          locale: user.locale,
        };
      },
    }),
  ],

  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        // See auth.config.ts for why this assertion is safe.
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
    /** Заблокированным пользователям не даём даже создать сессию. */
    async signIn({ user }) {
      return user.status !== "BLOCKED";
    },
  },

  secret: process.env.AUTH_SECRET,
  trustHost: true,
});
