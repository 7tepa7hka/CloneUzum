import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { BrandManager } from "@/components/admin/brand-manager";

export const metadata: Metadata = { title: "Бренды" };

export default async function AdminBrandsPage() {
  const brands = await prisma.brand.findMany({ where: { isActive: true }, orderBy: { name: "asc" } });

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Бренды</h1>
      <BrandManager initialBrands={brands.map((b) => ({ id: b.id, name: b.name, slug: b.slug, logo: b.logo }))} />
    </div>
  );
}
