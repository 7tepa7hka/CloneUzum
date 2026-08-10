"use client";

import { Plus, Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export interface VariantFormData {
  id?: string;
  sku: string;
  name: string;
  price: string;
  compareAtPrice: string;
  installmentMonths: string;
  stock: string;
  color: string;
  size: string;
}

export function createEmptyVariant(): VariantFormData {
  return { sku: "", name: "", price: "", compareAtPrice: "", installmentMonths: "", stock: "", color: "", size: "" };
}

interface VariantEditorProps {
  variants: VariantFormData[];
  onChange: (variants: VariantFormData[]) => void;
}

/**
 * Атрибуты варианта упрощены до двух самых частых (цвет/размер) вместо
 * полностью динамической формы по CategoryAttribute — этого достаточно для
 * подавляющего большинства товаров (одежда/обувь/электроника с цветами) и
 * не превращает форму продавца в конструктор форм. Остальные характеристики
 * товара (не варьируемые между SKU) заполняются отдельно как spec-атрибуты
 * категории — вне этого компонента.
 */
export function VariantEditor({ variants, onChange }: VariantEditorProps) {
  function updateVariant(index: number, patch: Partial<VariantFormData>) {
    onChange(variants.map((v, i) => (i === index ? { ...v, ...patch } : v)));
  }

  function removeVariant(index: number) {
    onChange(variants.filter((_, i) => i !== index));
  }

  return (
    <div className="flex flex-col gap-3">
      {variants.map((variant, index) => (
        <div key={index} className="rounded-[var(--radius-md)] border border-[var(--color-ink-200)] p-3">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-[12px] font-semibold text-[var(--color-ink-600)]">Вариант {index + 1}</span>
            {variants.length > 1 && (
              <button type="button" onClick={() => removeVariant(index)} className="text-[var(--color-ink-400)] hover:text-[var(--color-danger-500)]">
                <Trash2 className="size-4" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Input placeholder="SKU (артикул)" value={variant.sku} onChange={(e) => updateVariant(index, { sku: e.target.value })} />
            <Input placeholder="Цвет (необязательно)" value={variant.color} onChange={(e) => updateVariant(index, { color: e.target.value })} />
            <Input placeholder="Размер (необязательно)" value={variant.size} onChange={(e) => updateVariant(index, { size: e.target.value })} />
            <Input placeholder="Остаток на складе" type="number" min={0} value={variant.stock} onChange={(e) => updateVariant(index, { stock: e.target.value })} />
            <Input placeholder="Цена, сўм" type="number" min={0} value={variant.price} onChange={(e) => updateVariant(index, { price: e.target.value })} />
            <Input placeholder="Старая цена (для скидки)" type="number" min={0} value={variant.compareAtPrice} onChange={(e) => updateVariant(index, { compareAtPrice: e.target.value })} />
            <Input placeholder="Рассрочка, мес." type="number" min={0} value={variant.installmentMonths} onChange={(e) => updateVariant(index, { installmentMonths: e.target.value })} />
          </div>
        </div>
      ))}

      <Button type="button" variant="outline" size="sm" className="self-start" onClick={() => onChange([...variants, createEmptyVariant()])}>
        <Plus className="size-4" /> Добавить вариант
      </Button>
    </div>
  );
}
