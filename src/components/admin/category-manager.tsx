"use client";

import * as React from "react";
import { toast } from "sonner";
import * as Dialog from "@radix-ui/react-dialog";
import { Plus, Pencil, Trash2, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { upsertCategory, deleteCategory } from "@/actions/admin-categories.actions";

interface CategoryItem {
  id: string;
  nameRu: string;
  nameUz: string;
  nameEn: string;
  slug: string;
  parentId: string | null;
  isFeatured: boolean;
}

function buildTree(items: CategoryItem[], parentId: string | null = null): CategoryItem[] {
  return items.filter((c) => c.parentId === parentId);
}

export function CategoryManager({ initialCategories }: { initialCategories: CategoryItem[] }) {
  const [categories, setCategories] = React.useState(initialCategories);
  const [editing, setEditing] = React.useState<CategoryItem | "new" | null>(null);
  const [parentForNew, setParentForNew] = React.useState<string | null>(null);

  const topLevel = buildTree(categories, null);

  function renderNode(node: CategoryItem, depth: number) {
    const children = buildTree(categories, node.id);
    return (
      <div key={node.id}>
        <div className="flex items-center gap-2 border-b border-[var(--color-ink-100)] py-2.5" style={{ paddingLeft: depth * 20 }}>
          <span className="flex-1 text-[13px] text-[var(--color-ink-800)]">
            {node.nameRu} {node.isFeatured && <span className="ml-1 text-[10px] text-[var(--color-brand-500)]">★</span>}
          </span>
          <span className="text-[11px] text-[var(--color-ink-400)]">{node.slug}</span>
          <button
            onClick={() => {
              setParentForNew(node.id);
              setEditing("new");
            }}
            className="text-[var(--color-ink-400)] hover:text-[var(--color-brand-500)]"
            title="Добавить подкатегорию"
          >
            <Plus className="size-3.5" />
          </button>
          <button onClick={() => setEditing(node)} className="text-[var(--color-ink-400)] hover:text-[var(--color-brand-500)]" aria-label={`Редактировать «${node.nameRu}»`}>
            <Pencil className="size-3.5" />
          </button>
          <button
            onClick={async () => {
              const result = await deleteCategory(node.id);
              if (!result.success) toast.error(result.error);
              else {
                setCategories((prev) => prev.filter((c) => c.id !== node.id));
                toast.success("Категория удалена");
              }
            }}
            className="text-[var(--color-ink-400)] hover:text-[var(--color-danger-500)]"
            aria-label={`Удалить «${node.nameRu}»`}
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
        {children.map((child) => renderNode(child, depth + 1))}
      </div>
    );
  }

  return (
    <div>
      <div className="mb-3 flex justify-end">
        <Button
          size="sm"
          onClick={() => {
            setParentForNew(null);
            setEditing("new");
          }}
        >
          <Plus className="size-4" /> Новая категория
        </Button>
      </div>

      <div className="rounded-[var(--radius-md)] border border-[var(--color-ink-100)] bg-white p-2">
        {topLevel.map((node) => renderNode(node, 0))}
      </div>

      <CategoryFormDialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
        initial={editing === "new" ? null : editing}
        parentId={editing === "new" ? parentForNew : editing?.parentId ?? null}
        onSaved={(saved) => {
          setCategories((prev) => {
            const exists = prev.some((c) => c.id === saved.id);
            return exists ? prev.map((c) => (c.id === saved.id ? saved : c)) : [...prev, saved];
          });
          setEditing(null);
        }}
      />
    </div>
  );
}

function CategoryFormDialog({
  open,
  onOpenChange,
  initial,
  parentId,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initial: CategoryItem | null;
  parentId: string | null;
  onSaved: (category: CategoryItem) => void;
}) {
  const [nameRu, setNameRu] = React.useState("");
  const [nameUz, setNameUz] = React.useState("");
  const [nameEn, setNameEn] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [isFeatured, setIsFeatured] = React.useState(false);
  const [isPending, startTransition] = React.useTransition();

  React.useEffect(() => {
    if (open) {
      setNameRu(initial?.nameRu ?? "");
      setNameUz(initial?.nameUz ?? "");
      setNameEn(initial?.nameEn ?? "");
      setSlug(initial?.slug ?? "");
      setIsFeatured(initial?.isFeatured ?? false);
    }
  }, [open, initial]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const result = await upsertCategory({ id: initial?.id, nameRu, nameUz, nameEn, slug, parentId: parentId ?? undefined, isFeatured, position: 0 });
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success("Сохранено");
      onSaved({ id: initial?.id ?? crypto.randomUUID(), nameRu, nameUz, nameEn, slug, parentId, isFeatured });
    });
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--color-ink-950)]/40" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-[440px] -translate-x-1/2 -translate-y-1/2 rounded-[var(--radius-lg)] bg-white p-5 shadow-[var(--shadow-popover)]">
          <div className="mb-3 flex items-center justify-between">
            <Dialog.Title className="text-[15px] font-bold text-[var(--color-ink-900)]">{initial ? "Редактировать категорию" : "Новая категория"}</Dialog.Title>
            <Dialog.Close className="text-[var(--color-ink-400)] hover:text-[var(--color-ink-700)]">
              <X className="size-4" />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit} className="flex flex-col gap-2.5">
            <Input value={nameRu} onChange={(e) => setNameRu(e.target.value)} placeholder="Название (русский)" required />
            <Input value={nameUz} onChange={(e) => setNameUz(e.target.value)} placeholder="Название (o'zbek)" required />
            <Input value={nameEn} onChange={(e) => setNameEn(e.target.value)} placeholder="Name (english)" required />
            <Input value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="slug-latinicej" required />
            <label className="flex items-center gap-2 text-[13px] text-[var(--color-ink-700)]">
              <input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} className="size-4" />
              Показывать на главной странице
            </label>
            <Button type="submit" disabled={isPending} className="mt-1">
              {isPending ? "Сохранение..." : "Сохранить"}
            </Button>
          </form>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
