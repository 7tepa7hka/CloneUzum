"use client";

import * as React from "react";
import Image from "next/image";
import { toast } from "sonner";
import * as Dialog from "@radix-ui/react-dialog";
import { Plus, Pencil, Trash2, X, Tag } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUploader, type UploadedImage } from "@/components/shared/image-uploader";
import { upsertBrand, deleteBrand } from "@/actions/admin-content.actions";

interface BrandItem {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
}

export function BrandManager({ initialBrands }: { initialBrands: BrandItem[] }) {
  const [brands, setBrands] = React.useState(initialBrands);
  const [editing, setEditing] = React.useState<BrandItem | "new" | null>(null);

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <Button size="sm" onClick={() => setEditing("new")}>
          <Plus className="size-4" /> Новый бренд
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {brands.map((brand) => (
          <div key={brand.id} className="flex flex-col items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white p-3 text-center">
            <div className="relative flex size-12 items-center justify-center overflow-hidden rounded-[var(--radius-sm)] bg-[var(--color-ink-50)]">
              {brand.logo ? <Image src={brand.logo} alt={brand.name} width={48} height={48} className="object-cover" /> : <Tag className="size-5 text-[var(--color-ink-300)]" />}
            </div>
            <p className="text-[12px] font-medium text-[var(--color-ink-800)]">{brand.name}</p>
            <div className="flex gap-1.5">
              <button onClick={() => setEditing(brand)} className="text-[var(--color-ink-400)] hover:text-[var(--color-brand-500)]" aria-label={`Редактировать бренд «${brand.name}»`}>
                <Pencil className="size-3.5" />
              </button>
              <button
                onClick={async () => {
                  const result = await deleteBrand(brand.id);
                  if (!result.success) toast.error(result.error);
                  else {
                    setBrands((prev) => prev.filter((b) => b.id !== brand.id));
                    toast.success("Бренд деактивирован");
                  }
                }}
                className="text-[var(--color-ink-400)] hover:text-[var(--color-danger-500)]"
                aria-label={`Удалить бренд «${brand.name}»`}
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      <BrandFormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        initial={editing === "new" ? null : editing}
        onSaved={(saved) => {
          setBrands((prev) => (prev.some((b) => b.id === saved.id) ? prev.map((b) => (b.id === saved.id ? saved : b)) : [...prev, saved]));
          setEditing(null);
        }}
      />
    </div>
  );
}

function BrandFormDialog({ open, onOpenChange, initial, onSaved }: { open: boolean; onOpenChange: (o: boolean) => void; initial: BrandItem | null; onSaved: (b: BrandItem) => void }) {
  const [name, setName] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [logo, setLogo] = React.useState<UploadedImage[]>([]);
  const [isPending, startTransition] = React.useTransition();

  React.useEffect(() => {
    if (open) {
      setName(initial?.name ?? "");
      setSlug(initial?.slug ?? "");
      setLogo(initial?.logo ? [{ url: initial.logo, key: "logo" }] : []);
    }
  }, [open, initial]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await upsertBrand({ id: initial?.id, name, slug, logo: logo[0]?.url });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Сохранено");
      onSaved({ id: initial?.id ?? crypto.randomUUID(), name, slug, logo: logo[0]?.url ?? null });
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--color-ink-950)]/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-lg)] bg-white p-5 shadow-[var(--shadow-popover)]">
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="text-[15px] font-bold text-[var(--color-ink-900)]">{initial ? "Редактировать бренд" : "Новый бренд"}</Dialog.Title>
            <Dialog.Close className="text-[var(--color-ink-400)] hover:text-[var(--color-ink-700)]">
              <X className="size-4" />
            </Dialog.Close>
          </div>
          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <ImageUploader bucket="documents" images={logo} onChange={setLogo} maxFiles={1} />
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Название бренда" required />
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="slug" required />
            <Button type="submit" disabled={isPending} className="mt-1">
              {isPending ? "Сохранение..." : "Сохранить"}
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
