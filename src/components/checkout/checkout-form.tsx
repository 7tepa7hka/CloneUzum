"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Store, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatPrice, cn } from "@/lib/utils";
import { createOrder } from "@/actions/checkout.actions";
import { PickupPointList } from "./pickup-point-list";
import { AddressSelector, type AddressOption } from "./address-selector";
import { PaymentMethodSelector, type PaymentMethodValue } from "./payment-method-selector";
import type { CartSummary } from "@/lib/data/cart";

// Leaflet обращается к window при инициализации — обязателен динамический
// импорт без SSR, иначе сборка падает на сервере.
const PickupPointMap = dynamic(() => import("./pickup-point-map").then((m) => m.PickupPointMap), {
  ssr: false,
  loading: () => <div className="h-[320px] animate-pulse rounded-[var(--radius-md)] bg-[var(--color-ink-100)]" />,
});

interface PickupPointData {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  workingHours: { mon: string; sat?: string; sun?: string };
}

interface CheckoutFormProps {
  cartSummary: CartSummary;
  addresses: AddressOption[];
  pickupPoints: PickupPointData[];
  cityId: string;
}

export function CheckoutForm({ cartSummary, addresses: initialAddresses, pickupPoints, cityId }: CheckoutFormProps) {
  const router = useRouter();
  const [deliveryMethod, setDeliveryMethod] = React.useState<"PICKUP_POINT" | "COURIER">(pickupPoints.length > 0 ? "PICKUP_POINT" : "COURIER");
  const [addresses, setAddresses] = React.useState(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = React.useState<string | null>(initialAddresses[0]?.id ?? null);
  const [selectedPickupId, setSelectedPickupId] = React.useState<string | null>(pickupPoints[0]?.id ?? null);
  const [paymentMethod, setPaymentMethod] = React.useState<PaymentMethodValue>("CASH_ON_DELIVERY");
  const [note, setNote] = React.useState("");
  const [isPending, startTransition] = React.useTransition();

  function handleSubmit() {
    if (deliveryMethod === "COURIER" && !selectedAddressId) {
      toast.error("Выберите или добавьте адрес доставки");
      return;
    }
    if (deliveryMethod === "PICKUP_POINT" && !selectedPickupId) {
      toast.error("Выберите пункт выдачи");
      return;
    }

    startTransition(async () => {
      const result = await createOrder({
        deliveryMethod,
        addressId: selectedAddressId ?? undefined,
        pickupPointId: selectedPickupId ?? undefined,
        paymentMethod,
        note: note || undefined,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      if (result.data.redirectUrl) {
        // Внешний домен провайдера оплаты — обычная навигация, не router.push
        window.location.href = result.data.redirectUrl;
        return;
      }

      router.push(`/checkout/success?order=${result.data.orderNumber}`);
    });
  }

  return (
    <div className="flex flex-col gap-6 lg:flex-row">
      <div className="flex min-w-0 flex-1 flex-col gap-5">
        {/* Способ доставки */}
        <section className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
          <h2 className="mb-3 text-[15px] font-bold text-[var(--color-ink-900)]">Способ доставки</h2>
          <div className="mb-4 flex gap-2">
            <button
              onClick={() => setDeliveryMethod("PICKUP_POINT")}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-sm)] border py-2.5 text-[13px] font-medium",
                deliveryMethod === "PICKUP_POINT" ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)] text-[var(--color-brand-600)]" : "border-[var(--color-ink-200)] text-[var(--color-ink-700)]"
              )}
            >
              <Store className="size-4" /> Пункт выдачи
            </button>
            <button
              onClick={() => setDeliveryMethod("COURIER")}
              className={cn(
                "flex flex-1 items-center justify-center gap-2 rounded-[var(--radius-sm)] border py-2.5 text-[13px] font-medium",
                deliveryMethod === "COURIER" ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)] text-[var(--color-brand-600)]" : "border-[var(--color-ink-200)] text-[var(--color-ink-700)]"
              )}
            >
              <Truck className="size-4" /> Курьером
            </button>
          </div>

          {deliveryMethod === "PICKUP_POINT" ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-[1fr_260px]">
              <PickupPointMap points={pickupPoints} selectedId={selectedPickupId} onSelect={setSelectedPickupId} />
              <PickupPointList points={pickupPoints} selectedId={selectedPickupId} onSelect={setSelectedPickupId} />
            </div>
          ) : (
            <AddressSelector
              addresses={addresses}
              cityId={cityId}
              selectedId={selectedAddressId}
              onSelect={setSelectedAddressId}
              onAdded={(addr) => setAddresses((prev) => [...prev, addr])}
            />
          )}
        </section>

        {/* Способ оплаты */}
        <section className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
          <h2 className="mb-3 text-[15px] font-bold text-[var(--color-ink-900)]">Способ оплаты</h2>
          <PaymentMethodSelector value={paymentMethod} onChange={setPaymentMethod} />
        </section>

        {/* Комментарий к заказу */}
        <section className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
          <h2 id="order-note-label" className="mb-2 text-[15px] font-bold text-[var(--color-ink-900)]">Комментарий к заказу</h2>
          <textarea
            aria-labelledby="order-note-label"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Например, домофон не работает, звонить за 10 минут"
            rows={2}
            maxLength={500}
            className="w-full resize-none rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] p-2.5 text-sm focus:border-[var(--color-brand-500)] focus:outline-none"
          />
        </section>
      </div>

      {/* Итоговая сумма + подтверждение */}
      <div className="w-full lg:w-[320px] lg:shrink-0">
        <div className="sticky top-24 flex flex-col gap-3 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] p-4">
          <div className="flex justify-between text-[13px] text-[var(--color-ink-600)]">
            <span>Товары ({cartSummary.itemCount})</span>
            <span>{formatPrice(cartSummary.subtotal)}</span>
          </div>
          <div className="flex justify-between text-[13px] text-[var(--color-ink-600)]">
            <span>Доставка</span>
            <span>{cartSummary.deliveryFee === 0 ? "Бесплатно" : formatPrice(cartSummary.deliveryFee)}</span>
          </div>
          <div className="flex justify-between border-t border-[var(--color-ink-100)] pt-3 text-[16px] font-bold text-[var(--color-ink-900)]">
            <span>Итого</span>
            <span>{formatPrice(cartSummary.total)}</span>
          </div>
          <Button size="lg" onClick={handleSubmit} disabled={isPending}>
            {isPending ? "Оформляем..." : "Подтвердить заказ"}
          </Button>
          <p className="text-center text-[11px] text-[var(--color-ink-400)]">
            Нажимая «Подтвердить заказ», вы соглашаетесь с условиями покупки
          </p>
        </div>
      </div>
    </div>
  );
}
