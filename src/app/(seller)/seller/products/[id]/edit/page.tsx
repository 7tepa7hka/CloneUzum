import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getSellerProfileByUserId } from "@/lib/data/seller";
import { getCategoryOptions, getBrandOptions } from "@/lib/data/form-options";
import { DEFAULT_LOCALE } from "@/i18n/config";
import { ProductForm } from "@/components/seller/product-form";

export const metadata: Metadata = { title: "Редактирование товара" };

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({ params }: EditProductPageProps) {
  const { id } = await params;
  const session = await auth();
  const seller = await getSellerProfileByUserId(session!.user.id);
  if (!seller) notFound();

  const [product, categories, brands] = await Promise.all([
    prisma.product.findFirst({
      where: { id, sellerId: seller.id },
      include: { images: { orderBy: { position: "asc" } }, variants: true },
    }),
    getCategoryOptions(DEFAULT_LOCALE),
    getBrandOptions(),
  ]);

  if (!product) notFound();

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Редактирование товара</h1>
      <ProductForm
        categories={categories}
        brands={brands}
        initial={{
          id: product.id,
          name: product.name,
          categoryId: product.categoryId,
          brandId: product.brandId,
          description: product.description,
          shortDescription: product.shortDescription,
          isOriginal: product.isOriginal,
          images: product.images.map((img) => ({ url: img.url, key: img.id })),
          variants: product.variants.map((v) => ({
            id: v.id,
            sku: v.sku,
            name: v.name ?? "",
            price: String(v.price),
            compareAtPrice: v.compareAtPrice ? String(v.compareAtPrice) : "",
            installmentMonths: v.installmentMonths ? String(v.installmentMonths) : "",
            stock: String(v.stock),
            color: (v.attributes as Record<string, string> | null)?.color ?? "",
            size: (v.attributes as Record<string, string> | null)?.size ?? "",
          })),
        }}
      />
    </div>
  );
}
