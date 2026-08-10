import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Store, MapPin } from "lucide-react";
import { auth } from "@/auth";
import { getOrderDetail } from "@/lib/data/orders";
import { OrderStatusBadge } from "@/components/account/order-status-badge";
import { OrderTimeline } from "@/components/account/order-timeline";
import { formatPrice } from "@/lib/utils";

interface OrderDetailPageProps {
  params: Promise<{ id: string }>;
}

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CASH_ON_DELIVERY: "Наличными при получении",
  CARD_ON_DELIVERY: "Картой при получении",
  CLICK: "Click",
  PAYME: "Payme",
  UZUM_BANK: "Uzum Bank",
  INSTALLMENT: "Рассрочка Uzum Nasiya",
};

export default async function OrderDetailPage({ params }: OrderDetailPageProps) {
  const { id } = await params;
  const session = await auth();
  const order = await getOrderDetail(id, session!.user.id);

  if (!order) notFound();

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-xl font-bold text-[var(--color-ink-900)]">Заказ {order.orderNumber}</h1>
          <p className="text-[13px] text-[var(--color-ink-500)]">
            от {new Date(order.createdAt).toLocaleDateString("ru-RU", { day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-4">
          {/* Состав заказа, сгруппированный по продавцу и статусу позиции */}
          <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
            <h2 className="mb-3 text-[14px] font-bold text-[var(--color-ink-900)]">Состав заказа</h2>
            <div>
              {order.items.map((item) => (
                <div key={item.id} className="flex gap-3 border-b border-[var(--color-ink-100)] py-3 last:border-none">
                  <Link href={`/product/${item.product.slug}`} className="relative size-16 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-ink-50)]">
                    {item.product.images[0] && <Image src={item.product.images[0]!.url} alt="" fill sizes="64px" className="object-cover" />}
                  </Link>
                  <div className="flex-1">
                    <Link href={`/product/${item.product.slug}`} className="line-clamp-2 text-[13px] text-[var(--color-ink-800)] hover:text-[var(--color-brand-500)]">
                      {item.name}
                    </Link>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[var(--color-ink-400)]">
                      <Store className="size-3" /> {item.seller.companyName}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between text-[13px]">
                      <span className="text-[var(--color-ink-500)]">{item.quantity} × {formatPrice(item.price)}</span>
                      <span className="font-semibold text-[var(--color-ink-900)]">{formatPrice(item.total)}</span>
                    </div>
                    {item.status === "DELIVERED" && !item.review && (
                      <Link href={`/product/${item.product.slug}#reviews`} className="mt-1 inline-block text-[12px] font-medium text-[var(--color-brand-500)] hover:underline">
                        Оставить отзыв
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Таймлайн статусов */}
          <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
            <h2 className="mb-4 text-[14px] font-bold text-[var(--color-ink-900)]">История заказа</h2>
            <OrderTimeline history={order.statusHistory} />
          </div>
        </div>

        <div className="flex flex-col gap-4">
          {/* Доставка */}
          <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
            <h2 className="mb-2 text-[13px] font-bold text-[var(--color-ink-900)]">Доставка</h2>
            <div className="flex items-start gap-2 text-[13px] text-[var(--color-ink-700)]">
              <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--color-ink-400)]" />
              {order.pickupPoint ? (
                <span>
                  {order.pickupPoint.name}
                  <br />
                  <span className="text-[var(--color-ink-500)]">{order.pickupPoint.address}</span>
                </span>
              ) : order.address ? (
                <span>
                  {order.address.street}, {order.address.house}
                  {order.address.apartment && `, кв. ${order.address.apartment}`}
                  <br />
                  <span className="text-[var(--color-ink-500)]">{order.address.city.slug}</span>
                </span>
              ) : (
                <span className="text-[var(--color-ink-400)]">Не указано</span>
              )}
            </div>
          </div>

          {/* Оплата и сумма */}
          <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
            <h2 className="mb-2 text-[13px] font-bold text-[var(--color-ink-900)]">Оплата</h2>
            <p className="mb-3 text-[13px] text-[var(--color-ink-700)]">{PAYMENT_METHOD_LABELS[order.paymentMethod]}</p>
            <div className="flex flex-col gap-1.5 border-t border-[var(--color-ink-100)] pt-3 text-[13px]">
              <div className="flex justify-between text-[var(--color-ink-600)]">
                <span>Товары</span>
                <span>{formatPrice(order.subtotal)}</span>
              </div>
              <div className="flex justify-between text-[var(--color-ink-600)]">
                <span>Доставка</span>
                <span>{Number(order.deliveryFee) === 0 ? "Бесплатно" : formatPrice(order.deliveryFee)}</span>
              </div>
              <div className="flex justify-between border-t border-[var(--color-ink-100)] pt-1.5 font-bold text-[var(--color-ink-900)]">
                <span>Итого</span>
                <span>{formatPrice(order.total)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
