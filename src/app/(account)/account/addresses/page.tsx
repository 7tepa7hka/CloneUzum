import type { Metadata } from "next";
import { auth } from "@/auth";
import { getUserAddresses } from "@/lib/data/addresses";
import { getCities } from "@/lib/data/cities";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { AddressManager } from "@/components/account/address-manager";

export const metadata: Metadata = { title: "Мои адреса" };

export default async function AddressesPage() {
  const session = await auth();
  const [addresses, cities] = await Promise.all([getUserAddresses(session!.user.id), getCities(DEFAULT_LOCALE)]);

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Мои адреса</h1>
      <AddressManager
        initialAddresses={addresses.map((a) => ({
          id: a.id,
          title: a.title,
          street: a.street,
          house: a.house,
          apartment: a.apartment,
          isDefault: a.isDefault,
          cityName: a.city.slug,
        }))}
        cities={cities}
      />
    </div>
  );
}
