import Link from "next/link";
import { CheckCircle2, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { formatPrice } from "@/lib/utils";

interface SuccessPageProps {
  searchParams: Promise<{ order?: string }>;
}

export default async function CheckoutSuccessPage({ searchParams }: SuccessPageProps) {
  const { order: orderNumber } = await searchParams;
  const order = orderNumber ? await prisma.order.findUnique({ where: { orderNumber } }) : null;

  if (!order) {
    return (
      <div className="container-page flex flex-col items-center gap-3 py-24 text-center">
        <h1 className="text-lg font-bold text-[var(--color-ink-900)]">Заказ не найден</h1>
        <Button asChild variant="outline" size="sm">
          <Link href="/">На главную</Link>
        </Button>
      </div>
    );
  }

  // Для онлайн-оплаты пользователь мог вернуться до прихода вебхука —
  // показываем разное состояние в зависимости от paymentStatus, а не всегда
  // "успех", чтобы не вводить в заблуждение при ещё не подтверждённой оплате.
  const isConfirmed = order.paymentStatus === "PAID" || order.status === "CONFIRMED";

  return (
    <div className="container-page flex flex-col items-center gap-4 py-20 text-center">
      {isConfirmed ? (
        <CheckCircle2 className="size-14 text-[var(--color-success-500)]" />
      ) : (
        <Clock className="size-14 text-[var(--color-warning-500)]" />
      )}

      <h1 className="text-xl font-bold text-[var(--color-ink-900)]">
        {isConfirmed ? "Заказ оформлен!" : "Ожидаем подтверждения оплаты"}
      </h1>

      <p className="max-w-md text-sm text-[var(--color-ink-600)]">
        Номер заказа: <span className="font-semibold text-[var(--color-ink-900)]">{order.orderNumber}</span>
        <br />
        Сумма: <span className="font-semibold text-[var(--color-ink-900)]">{formatPrice(order.total)}</span>
      </p>

      {!isConfirmed && (
        <p className="max-w-md text-[13px] text-[var(--color-ink-500)]">
          Если оплата прошла, статус обновится в течение нескольких секунд — обновите страницу или загляните в
          личный кабинет.
        </p>
      )}

      <div className="mt-2 flex gap-2.5">
        <Button asChild variant="outline" size="sm">
          <Link href="/catalog/all">Продолжить покупки</Link>
        </Button>
        <Button asChild size="sm">
          <Link href={`/account/orders/${order.id}`}>Перейти к заказу</Link>
        </Button>
      </div>
    </div>
  );
}
