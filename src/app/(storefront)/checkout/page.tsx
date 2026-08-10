import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { auth } from "@/auth";
import { getCartWithDetails } from "@/lib/data/cart";
import { getUserAddresses, getPickupPointsByCity } from "@/lib/data/addresses";
import { getCities, DEFAULT_CITY_SLUG } from "@/lib/data/cities";
import { CITY_COOKIE_NAME } from "@/constants/cookies";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { CheckoutForm } from "@/components/checkout/checkout-form";

export const metadata: Metadata = { title: "Оформление заказа" };

export default async function CheckoutPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/login?callbackUrl=/checkout");
  }

  const cartSummary = await getCartWithDetails();
  if (cartSummary.itemCount === 0) {
    redirect("/cart");
  }

  const cookieStore = await cookies();
  const citySlug = cookieStore.get(CITY_COOKIE_NAME)?.value ?? DEFAULT_CITY_SLUG;
  const cities = await getCities(DEFAULT_LOCALE);
  const city = cities.find((c) => c.slug === citySlug) ?? cities[0];

  const [addresses, pickupPoints] = await Promise.all([
    getUserAddresses(session.user.id),
    city ? getPickupPointsByCity(city.id) : Promise.resolve([]),
  ]);

  return (
    <div className="container-page py-6">
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Оформление заказа</h1>
      <CheckoutForm
        cartSummary={cartSummary}
        addresses={addresses.map((a) => ({ id: a.id, title: a.title, street: a.street, house: a.house, apartment: a.apartment, city: { name: a.city.slug } }))}
        pickupPoints={pickupPoints.map((p) => ({
          id: p.id,
          name: p.name,
          address: p.address,
          latitude: p.latitude,
          longitude: p.longitude,
          workingHours: p.workingHours as { mon: string; sat?: string; sun?: string },
        }))}
        cityId={city?.id ?? ""}
      />
    </div>
  );
}
