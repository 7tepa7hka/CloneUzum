"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUploader, type UploadedImage } from "@/components/shared/image-uploader";
import { VariantEditor, createEmptyVariant, type VariantFormData } from "./variant-editor";
import { upsertProduct, type ProductFormInput } from "@/actions/seller-product.actions";

interface CategoryOption {
  id: string;
  name: string;
  parentId: string | null;
}
interface BrandOption {
  id: string;
  name: string;
}

interface ProductFormProps {
  categories: CategoryOption[];
  brands: BrandOption[];
  initial?: {
    id: string;
    name: string;
    categoryId: string;
    brandId: string | null;
    description: string | null;
    shortDescription: string | null;
    isOriginal: boolean;
    images: UploadedImage[];
    variants: VariantFormData[];
  };
}

function toNumber(value: string): number | undefined {
  const n = Number(value);
  return value.trim() !== "" && !Number.isNaN(n) ? n : undefined;
}

export function ProductForm({ categories, brands, initial }: ProductFormProps) {
  const router = useRouter();
  const [name, setName] = React.useState(initial?.name ?? "");
  const [categoryId, setCategoryId] = React.useState(initial?.categoryId ?? "");
  const [brandId, setBrandId] = React.useState(initial?.brandId ?? "");
  const [description, setDescription] = React.useState(initial?.description ?? "");
  const [shortDescription, setShortDescription] = React.useState(initial?.shortDescription ?? "");
  const [isOriginal, setIsOriginal] = React.useState(initial?.isOriginal ?? false);
  const [images, setImages] = React.useState<UploadedImage[]>(initial?.images ?? []);
  const [variants, setVariants] = React.useState<VariantFormData[]>(initial?.variants ?? [createEmptyVariant()]);
  const [isPending, startTransition] = React.useTransition();

  // Категории показываем только "листовые" (без детей) — товар не может
  // быть привязан к промежуточному узлу дерева, это ломает логику подсчёта
  // потомков в каталоге (см. getCategoryBySlug, Фаза 2).
  const parentIds = new Set(categories.map((c) => c.parentId).filter(Boolean));
  const leafCategories = categories.filter((c) => !parentIds.has(c.id));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    if (images.length === 0) {
      toast.error("Добавьте хотя бы одно изображение");
      return;
    }

    const parsedVariants: ProductFormInput["variants"] = [];
    for (const v of variants) {
      if (!v.sku.trim()) {
        toast.error("У каждого варианта должен быть SKU");
        return;
      }
      const price = toNumber(v.price);
      if (!price || price <= 0) {
        toast.error(`Укажите корректную цену для варианта «${v.sku}»`);
        return;
      }
      const attributes: Record<string, string> = {};
      if (v.color) attributes.color = v.color;
      if (v.size) attributes.size = v.size;

      parsedVariants.push({
        id: v.id,
        sku: v.sku,
        name: v.name || undefined,
        price,
        compareAtPrice: toNumber(v.compareAtPrice),
        installmentMonths: toNumber(v.installmentMonths),
        stock: toNumber(v.stock) ?? 0,
        attributes: Object.keys(attributes).length ? attributes : undefined,
      });
    }

    startTransition(async () => {
      const result = await upsertProduct({
        id: initial?.id,
        name,
        categoryId,
        brandId: brandId || undefined,
        description: description || undefined,
        shortDescription: shortDescription || undefined,
        isOriginal,
        imageUrls: images.map((i) => i.url),
        variants: parsedVariants,
      });

      if (!result.success) {
        toast.error(result.error);
        return;
      }

      toast.success(initial ? "Товар обновлён и отправлен на модерацию" : "Товар создан и отправлен на модерацию");
      router.push("/seller/products");
    });
  }

  return (
    <form onSubmit={handleSubmit} className="flex max-w-3xl flex-col gap-5">
      <section>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Название товара</label>
        <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Например, Смартфон Samsung Galaxy S24 128GB" required />
      </section>

      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Категория</label>
          <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} required className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] px-3 text-sm">
            <option value="">Выберите категорию</option>
            {leafCategories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Бренд (необязательно)</label>
          <select value={brandId} onChange={(e) => setBrandId(e.target.value)} className="h-10 w-full rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] px-3 text-sm">
            <option value="">Без бренда</option>
            {brands.map((b) => (
              <option key={b.id} value={b.id}>{b.name}</option>
            ))}
          </select>
        </div>
      </section>

      <section>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Краткое описание</label>
        <Input value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} placeholder="Отображается в карточке товара, до 300 символов" maxLength={300} />
      </section>

      <section>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Полное описание</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={5}
          className="w-full resize-none rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] p-2.5 text-sm focus:border-[var(--color-brand-500)] focus:outline-none"
        />
      </section>

      <section>
        <label className="flex items-center gap-2 text-[13px] text-[var(--color-ink-700)]">
          <input type="checkbox" checked={isOriginal} onChange={(e) => setIsOriginal(e.target.checked)} className="size-4 rounded border-[var(--color-ink-300)]" />
          Товар является оригинальным (отображается бейдж «Оригинал»)
        </label>
      </section>

      <section>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Изображения</label>
        <ImageUploader bucket="products" images={images} onChange={setImages} />
      </section>

      <section>
        <label className="mb-1.5 block text-[13px] font-medium text-[var(--color-ink-700)]">Варианты и цены</label>
        <VariantEditor variants={variants} onChange={setVariants} />
      </section>

      <div className="flex gap-2.5 border-t border-[var(--color-ink-100)] pt-4">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Сохранение..." : initial ? "Сохранить изменения" : "Создать товар"}
        </Button>
        <Button type="button" variant="ghost" onClick={() => router.push("/seller/products")}>
          Отмена
        </Button>
      </div>
      <p className="text-[12px] text-[var(--color-ink-400)]">
        После сохранения товар отправляется на модерацию администратором и не отображается в каталоге до одобрения.
      </p>
    </form>
  );
}
