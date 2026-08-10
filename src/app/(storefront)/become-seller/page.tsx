import type { Metadata } from "next";
import { TrendingUp, Users, Zap } from "lucide-react";
import { auth } from "@/auth";
import { SellerApplicationForm } from "@/components/seller/application-form";

export const metadata: Metadata = { title: "Стать продавцом" };

const BENEFITS = [
  { icon: Users, title: "Миллионы покупателей", text: "Доступ к активной аудитории маркетплейса по всему Узбекистану" },
  { icon: Zap, title: "Быстрый старт", text: "Модерация заявки за 1-2 дня, простой кабинет для управления товарами" },
  { icon: TrendingUp, title: "Прозрачная комиссия", text: "Фиксированный процент с продажи, никаких скрытых платежей" },
];

export default async function BecomeSellerPage() {
  const session = await auth();

  return (
    <div className="container-page py-10">
      <div className="mx-auto max-w-3xl text-center">
        <h1 className="text-2xl font-bold text-[var(--color-ink-900)] md:text-3xl">Продавайте на Bozor</h1>
        <p className="mx-auto mt-2 max-w-xl text-[15px] text-[var(--color-ink-600)]">
          Разместите свои товары на маркетплейсе и получите доступ к тысячам покупателей уже сегодня
        </p>
      </div>

      <div className="mx-auto mt-8 grid max-w-3xl grid-cols-1 gap-4 sm:grid-cols-3">
        {BENEFITS.map((b) => (
          <div key={b.title} className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4 text-center">
            <b.icon className="mx-auto mb-2 size-6 text-[var(--color-brand-500)]" />
            <h3 className="text-[13px] font-semibold text-[var(--color-ink-900)]">{b.title}</h3>
            <p className="mt-1 text-[12px] text-[var(--color-ink-500)]">{b.text}</p>
          </div>
        ))}
      </div>

      <div className="mx-auto mt-10 max-w-lg">
        <h2 className="mb-4 text-lg font-bold text-[var(--color-ink-900)]">Заявка на регистрацию</h2>
        <SellerApplicationForm isAuthenticated={!!session?.user} />
      </div>
    </div>
  );
}
