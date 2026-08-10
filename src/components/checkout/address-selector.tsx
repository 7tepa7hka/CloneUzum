"use client";

import * as React from "react";
import { Plus, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { createAddress } from "@/actions/address.actions";

export interface AddressOption {
  id: string;
  title: string | null;
  street: string;
  house: string;
  apartment: string | null;
  city: { name: string };
}

interface AddressSelectorProps {
  addresses: AddressOption[];
  cityId: string;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onAdded: (address: AddressOption) => void;
}

export function AddressSelector({ addresses, cityId, selectedId, onSelect, onAdded }: AddressSelectorProps) {
  const [isAdding, setIsAdding] = React.useState(addresses.length === 0);
  const [street, setStreet] = React.useState("");
  const [house, setHouse] = React.useState("");
  const [apartment, setApartment] = React.useState("");
  const [comment, setComment] = React.useState("");
  const [isPending, startTransition] = React.useTransition();

  function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!street.trim() || !house.trim()) {
      toast.error("Укажите улицу и номер дома");
      return;
    }

    startTransition(async () => {
      const result = await createAddress({ cityId, street, house, apartment: apartment || undefined, comment: comment || undefined, isDefault: addresses.length === 0 });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      onAdded({ id: result.data.addressId, title: null, street, house, apartment: apartment || null, city: { name: "" } });
      onSelect(result.data.addressId);
      setIsAdding(false);
      setStreet("");
      setHouse("");
      setApartment("");
      setComment("");
    });
  }

  return (
    <div className="flex flex-col gap-2">
      {addresses.map((address) => (
        <button
          key={address.id}
          type="button"
          onClick={() => onSelect(address.id)}
          className={cn(
            "flex items-start gap-2.5 rounded-[var(--radius-sm)] border p-3 text-left transition-colors",
            selectedId === address.id ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)]" : "border-[var(--color-ink-200)] hover:border-[var(--color-ink-300)]"
          )}
        >
          <MapPin className="mt-0.5 size-4 shrink-0 text-[var(--color-ink-400)]" />
          <span className="text-[13px] text-[var(--color-ink-800)]">
            {address.title && <span className="mr-1.5 font-medium">{address.title}</span>}
            {address.street}, {address.house}
            {address.apartment && `, кв. ${address.apartment}`}
          </span>
        </button>
      ))}

      {isAdding ? (
        <form onSubmit={handleAdd} className="flex flex-col gap-2 rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] p-3">
          <div className="grid grid-cols-2 gap-2">
            <Input value={street} onChange={(e) => setStreet(e.target.value)} placeholder="Улица" aria-label="Улица" />
            <Input value={house} onChange={(e) => setHouse(e.target.value)} placeholder="Дом" aria-label="Номер дома" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input value={apartment} onChange={(e) => setApartment(e.target.value)} placeholder="Квартира (необязательно)" aria-label="Квартира" />
            <Input value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Комментарий курьеру" aria-label="Комментарий курьеру" />
          </div>
          <div className="flex gap-2">
            <Button type="submit" size="sm" disabled={isPending}>
              {isPending ? "Сохранение..." : "Сохранить адрес"}
            </Button>
            {addresses.length > 0 && (
              <Button type="button" size="sm" variant="ghost" onClick={() => setIsAdding(false)}>
                Отмена
              </Button>
            )}
          </div>
        </form>
      ) : (
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="flex items-center gap-2 rounded-[var(--radius-sm)] border border-dashed border-[var(--color-ink-300)] p-3 text-[13px] text-[var(--color-ink-600)] hover:border-[var(--color-brand-400)] hover:text-[var(--color-brand-500)]"
        >
          <Plus className="size-4" /> Добавить новый адрес
        </button>
      )}
    </div>
  );
}
