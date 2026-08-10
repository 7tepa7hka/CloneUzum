"use client";

import * as React from "react";
import { toast } from "sonner";
import { MapPin, Star, Trash2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogTrigger,
  AlertDialogContent,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { createAddress, deleteAddress, setDefaultAddress } from "@/actions/address.actions";
import { cn } from "@/lib/utils";
import type { CityOption } from "@/lib/data/cities";

interface AddressItem {
  id: string;
  title: string | null;
  street: string;
  house: string;
  apartment: string | null;
  isDefault: boolean;
  cityName: string;
}

export function AddressManager({ initialAddresses, cities }: { initialAddresses: AddressItem[]; cities: CityOption[] }) {
  const [addresses, setAddresses] = React.useState(initialAddresses);
  const [isFormOpen, setIsFormOpen] = React.useState(false);
  const [cityId, setCityId] = React.useState(cities[0]?.id ?? "");
  const [street, setStreet] = React.useState("");
  const [house, setHouse] = React.useState("");
  const [apartment, setApartment] = React.useState("");
  const [title, setTitle] = React.useState("");
  const [isPending, startTransition] = React.useTransition();

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!street.trim() || !house.trim()) {
      toast.error("Укажите улицу и номер дома");
      return;
    }

    startTransition(async () => {
      const result = await createAddress({ cityId, street, house, apartment: apartment || undefined, title: title || undefined, isDefault: addresses.length === 0 });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      setAddresses((prev) => [
        ...prev,
        { id: result.data.addressId, title: title || null, street, house, apartment: apartment || null, isDefault: addresses.length === 0, cityName: cities.find((c) => c.id === cityId)?.slug ?? "" },
      ]);
      setIsFormOpen(false);
      setStreet("");
      setHouse("");
      setApartment("");
      setTitle("");
      toast.success("Адрес добавлен");
    });
  }

  function handleDelete(id: string) {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
    startTransition(async () => {
      const result = await deleteAddress(id);
      if (!result.success) toast.error(result.error);
    });
  }

  function handleSetDefault(id: string) {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
    startTransition(async () => {
      const result = await setDefaultAddress(id);
      if (!result.success) toast.error(result.error);
    });
  }

  return (
    <div className="flex max-w-lg flex-col gap-3">
      {addresses.map((address) => (
        <div key={address.id} className={cn("flex items-start gap-3 rounded-[var(--radius-md)] border p-4", address.isDefault ? "border-[var(--color-brand-300)] bg-[var(--color-brand-50)]" : "border-[var(--color-ink-100)]")}>
          <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--color-ink-400)]" />
          <div className="flex-1">
            <p className="text-[13px] text-[var(--color-ink-800)]">
              {address.title && <span className="mr-1.5 font-semibold">{address.title}</span>}
              {address.street}, {address.house}
              {address.apartment && `, кв. ${address.apartment}`}
            </p>
            {address.isDefault ? (
              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-[var(--color-brand-600)]">
                <Star className="size-3 fill-current" /> Основной адрес
              </span>
            ) : (
              <button onClick={() => handleSetDefault(address.id)} className="mt-1 text-[11px] text-[var(--color-ink-500)] hover:text-[var(--color-brand-500)]">
                Сделать основным
              </button>
            )}
          </div>

          <AlertDialog>
            <AlertDialogTrigger asChild>
              <button aria-label="Удалить адрес" className="text-[var(--color-ink-400)] hover:text-[var(--color-danger-500)]">
                <Trash2 className="size-4" />
              </button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle className="text-[15px] font-bold text-[var(--color-ink-900)]">Удалить адрес?</AlertDialogTitle>
              <AlertDialogDescription className="mt-1 text-[13px] text-[var(--color-ink-500)]">
                Это действие нельзя отменить. Адрес «{address.street}, {address.house}» будет удалён.
              </AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel asChild>
                  <Button variant="ghost" size="sm">Отмена</Button>
                </AlertDialogCancel>
                <AlertDialogAction asChild>
                  <Button variant="danger" size="sm" onClick={() => handleDelete(address.id)}>Удалить</Button>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      ))}

      {isFormOpen ? (
        <form onSubmit={handleAdd} className="flex flex-col gap-2.5 rounded-[var(--radius-md)] border border-[var(--color-ink-200)] p-4">
          <select value={cityId} onChange={(e) => setCityId(e.target.value)} className="h-9 rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] px-2.5 text-sm">
            {cities.map((city) => (
              <option key={city.id} value={city.id}>{city.name}</option>
            ))}
          </select>
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название (например, Дом)" />
          <div className="grid grid-cols-2 gap-2.5">
            <Input value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Улица" />
            <Input value={house} onChange={(e) => setHouse(e.target.value)} placeholder="Дом" />
          </div>
          <Input value={apartment} onChange={(e) => setApartment(e.target.value)} placeholder="Квартира (необязательно)" />
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isPending}>{isPending ? "Сохранение..." : "Сохранить"}</Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setIsFormOpen(false)}>Отмена</Button>
          </div>
        </form>
      ) : (
        <button
          onClick={() => setIsFormOpen(true)}
          className="flex items-center justify-center gap-2 rounded-[var(--radius-md)] border border-dashed border-[var(--color-ink-300)] py-3 text-[13px] font-medium text-[var(--color-ink-600)] hover:border-[var(--color-brand-400)] hover:text-[var(--color-brand-500)]"
        >
          <Plus className="size-4" /> Добавить адрес
        </button>
      )}
    </div>
  );
}
