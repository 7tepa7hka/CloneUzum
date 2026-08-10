"use client";

import * as React from "react";
import Image from "next/image";
import { toast } from "sonner";
import * as Dialog from "@radix-ui/react-dialog";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUploader, type UploadedImage } from "@/components/shared/image-uploader";
import { upsertBanner, deleteBanner, toggleBannerActive } from "@/actions/admin-content.actions";

interface BannerItem {
  id: string;
  title: string;
  image: string;
  link: string | null;
  position: string;
  isActive: boolean;
  priority: number;
}

const POSITION_LABELS: Record<string, string> = { HOME_MAIN: "Главная (основной)", HOME_SECONDARY: "Главная (доп.)", CATEGORY: "Категория" };

export function BannerManager({ initialBanners }: { initialBanners: BannerItem[] }) {
  const [banners, setBanners] = React.useState(initialBanners);
  const [editing, setEditing] = React.useState<BannerItem | "new" | null>(null);

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Новый баннер
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {banners.map((banner) => (
          <div key={banner.id} className="overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white">
            <div className="relative aspect-[21/6] bg-[var(--color-ink-50)]">
              <Image src={banner.image} alt={banner.title} fill sizes="360px" className="object-cover" />
            </div>
            <div className="p-3">
              <p className="truncate text-[13px] font-medium text-[var(--color-ink-900)]">{banner.title}</p>
              <p className="text-[11px] text-[var(--color-ink-500)]">{POSITION_LABELS[banner.position]}</p>
              <div className="mt-2 flex items-center justify-between">
                <label className="flex items-center gap-1.5 text-[11px] text-[var(--color-ink-600)]">
                  <input
                    type="checkbox"
                    checked={banner.isActive}
                    onChange={async (e) => {
                      const isActive = e.target.checked;
                      setBanners((prev) => prev.map((b) => (b.id === banner.id ? { ...b, isActive } : b)));
                      await toggleBannerActive(banner.id, isActive);
                    }}
                  />
                  Активен
                </label>
                <div className="flex gap-1.5">
                  <button onClick={() => setEditing(banner)} className="text-[var(--color-ink-400)] hover:text-[var(--color-brand-500)]" aria-label={`Редактировать баннер «${banner.title}»`}>
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    onClick={async () => {
                      const result = await deleteBanner(banner.id);
                      if (!result.success) toast.error(result.error);
                      else {
                        setBanners((prev) => prev.filter((b) => b.id !== banner.id));
                        toast.success("Баннер удалён");
                      }
                    }}
                    className="text-[var(--color-ink-400)] hover:text-[var(--color-danger-500)]"
                    aria-label={`Удалить баннер «${banner.title}»`}
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <BannerFormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        initial={editing === "new" ? null : editing}
        onSaved={(saved) => {
          setBanners((prev) => (prev.some((b) => b.id === saved.id) ? prev.map((b) => (b.id === saved.id ? saved : b)) : [...prev, saved]));
          setEditing(null);
        }}
      />
    </div>
  );
}

function BannerFormDialog({ open, onOpenChange, initial, onSaved }: { open: boolean; onOpenChange: (o: boolean) => void; initial: BannerItem | null; onSaved: (b: BannerItem) => void }) {
  const [title, setTitle] = React.useState("");
  const [link, setLink] = React.useState("");
  const [position, setPosition] = React.useState("HOME_MAIN");
  const [images, setImages] = React.useState<UploadedImage[]>([]);
  const [isPending, startTransition] = React.useTransition();

  React.useEffect(() => {
    if (open) {
      setTitle(initial?.title ?? "");
      setLink(initial?.link ?? "");
      setPosition(initial?.position ?? "HOME_MAIN");
      setImages(initial?.image ? [{ url: initial.image, key: "banner" }] : []);
    }
  }, [open, initial]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!images[0]) {
      toast.error("Загрузите изображение баннера");
      return;
    }
    startTransition(async () => {
      const result = await upsertBanner({ id: initial?.id, title, image: images[0]!.url, link: link || undefined, position: position as "HOME_MAIN" | "HOME_SECONDARY" | "CATEGORY", priority: 0 });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Сохранено");
      onSaved({ id: initial?.id ?? crypto.randomUUID(), title, image: images[0]!.url, link: link || null, position, isActive: true, priority: 0 });
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--color-ink-950)]/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-lg)] bg-white p-5 shadow-[var(--shadow-popover)]">
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="text-[15px] font-bold text-[var(--color-ink-900)]">{initial ? "Редактировать баннер" : "Новый баннер"}</Dialog.Title>
            <Dialog.Close className="text-[var(--color-ink-400)] hover:text-[var(--color-ink-700)]">
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <ImageUploader bucket="documents" images={images} onChange={setImages} maxFiles={1} />
            <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Заголовок (для аналитики)" required />
            <Input value={link} onChange={(e) => setLink(e.target.value)} placeholder="Ссылка при клике (/catalog/...)" />
            <select value={position} onChange={(e) => setPosition(e.target.value)} className="h-10 rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] px-3 text-sm">
              {Object.entries(POSITION_LABELS).map(([value, label]) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <Button type="submit" disabled={isPending} className="mt-1">
              {isPending ? "Сохранение..." : "Сохранить"}
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
