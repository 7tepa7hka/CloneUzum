import type { Metadata } from "next";
import { Manrope, Inter } from "next/font/google";
import { NextIntlClientProvider } from "next-intl";
import { getMessages } from "next-intl/server";
import { Toaster } from "sonner";
import { QueryProvider } from "@/components/providers/query-provider";
import "./globals.css";

const manrope = Manrope({ subsets: ["latin", "cyrillic"], variable: "--font-display", display: "swap" });
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: {
    default: "Bozor — маркетплейс товаров в Узбекистане",
    template: "%s | Bozor",
  },
  description: "Тысячи товаров от проверенных продавцов с доставкой по всему Узбекистану.",
};

/**
 * Корневой layout содержит только то, что действительно общее для ВСЕХ
 * групп маршрутов (шрифты, i18n, Query, тосты). Header/Footer/MobileNav —
 * см. src/app/(storefront)/layout.tsx, они специфичны для витрины.
 */
export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const messages = await getMessages();

  return (
    <html lang="ru" className={`${manrope.variable} ${inter.variable}`}>
      <body className="min-h-screen bg-white font-[family-name:var(--font-body)] antialiased">
        <NextIntlClientProvider messages={messages}>
          <QueryProvider>
            {children}
            <Toaster
              position="top-center"
              toastOptions={{
                style: {
                  borderRadius: "var(--radius-md)",
                  fontFamily: "var(--font-body)",
                  fontSize: "14px",
                },
              }}
            />
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
