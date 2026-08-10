import type { Metadata } from "next";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { getCategoryOptions, getBrandOptions } from "@/lib/data/form-options";
import { ProductForm } from "@/components/seller/product-form";

export const metadata: Metadata = { title: "Новый товар" };

export default async function NewProductPage() {
  const [categories, brands] = await Promise.all([getCategoryOptions(DEFAULT_LOCALE), getBrandOptions()]);

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Новый товар</h1>
      <ProductForm categories={categories} brands={brands} />
    </div>
  );
}
