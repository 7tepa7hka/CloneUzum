"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MoreVertical, Pencil, Archive, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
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
import { Button } from "@/components/ui/button";
import { ProductStatusBadge } from "./product-status-badge";
import { formatPrice } from "@/lib/utils";
import { deleteProduct, archiveProduct } from "@/actions/seller-product.actions";
import type { ProductStatus } from "@prisma/client";

interface ProductRowProps {
  id: string;
  name: string;
  image: string | null;
  status: ProductStatus;
  minPrice: number;
  totalStock: number;
}

export function ProductListRow({ id, name, image, status, minPrice, totalStock }: ProductRowProps) {
  const router = useRouter();

  function handleArchive() {
    archiveProduct(id).then((result) => {
      if (!result.success) toast.error(result.error);
      else toast.success("Товар архивирован");
    });
  }

  function handleDelete() {
    deleteProduct(id).then((result) => {
      if (!result.success) toast.error(result.error);
      else toast.success("Товар удалён");
    });
  }

  return (
    <div className="flex items-center gap-3 border-b border-[var(--color-ink-100)] py-3 last:border-none">
      <div className="relative size-12 shrink-0 overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-ink-50)]">
        {image && <Image src={image} alt="" fill sizes="48px" className="object-cover" />}
      </div>

      <div className="min-w-0 flex-1">
        <p className="truncate text-[13px] font-medium text-[var(--color-ink-900)]">{name}</p>
        <p className="text-[12px] text-[var(--color-ink-500)]">Остаток: {totalStock} шт.</p>
      </div>

      <span className="hidden w-28 shrink-0 text-[13px] font-semibold text-[var(--color-ink-900)] sm:block">{formatPrice(minPrice)}</span>
      <div className="w-32 shrink-0">
        <ProductStatusBadge status={status} />
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button aria-label="Действия с товаром" className="flex size-8 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-[var(--color-ink-500)] hover:bg-[var(--color-ink-100)]">
            <MoreVertical className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onSelect={() => router.push(`/seller/products/${id}/edit`)}>
            <Pencil className="size-3.5" /> Редактировать
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={handleArchive}>
            <Archive className="size-3.5" /> В архив
          </DropdownMenuItem>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-[var(--color-danger-500)]">
                <Trash2 className="size-3.5" /> Удалить
              </DropdownMenuItem>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogTitle className="text-[15px] font-bold text-[var(--color-ink-900)]">Удалить товар?</AlertDialogTitle>
              <AlertDialogDescription className="mt-1 text-[13px] text-[var(--color-ink-500)]">
                «{name}» будет удалён без возможности восстановления, включая все отзывы и историю продаж.
              </AlertDialogDescription>
              <AlertDialogFooter>
                <AlertDialogCancel asChild>
                  <Button variant="ghost" size="sm">Отмена</Button>
                </AlertDialogCancel>
                <AlertDialogAction asChild>
                  <Button variant="danger" size="sm" onClick={handleDelete}>Удалить</Button>
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </DropdownMenuContent>
      </DropdownMenu>

      <Link href={`/seller/products/${id}/edit`} className="hidden text-[var(--color-ink-400)] hover:text-[var(--color-brand-500)] sm:block">
        <Pencil className="size-4" />
      </Link>
    </div>
  );
}
