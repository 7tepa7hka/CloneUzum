import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { BannerManager } from "@/components/admin/banner-manager";

export const metadata: Metadata = { title: "Баннеры" };

export default async function AdminBannersPage() {
  const banners = await prisma.banner.findMany({ orderBy: { priority: "desc" } });

  return (
    <div>
      <h1 className="mb-4 text-xl font-bold text-[var(--color-ink-900)]">Баннеры</h1>
      <BannerManager
        initialBanners={banners.map((b) => ({ id: b.id, title: b.title, image: b.image, link: b.link, position: b.position, isActive: b.isActive, priority: b.priority }))}
      />
    </div>
  );
}
