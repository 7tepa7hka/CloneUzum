"use client";

import * as React from "react";
import Image from "next/image";
import { useDropzone } from "react-dropzone";
import { Upload, X, Loader2, GripVertical } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export interface UploadedImage {
  url: string;
  key: string;
}

interface ImageUploaderProps {
  bucket: "products" | "documents" | "avatars";
  images: UploadedImage[];
  onChange: (images: UploadedImage[]) => void;
  maxFiles?: number;
}

/**
 * Множественная загрузка с реордерингом drag-and-drop (порядок изображений
 * = ProductImage.position, первое — главное фото карточки). Загрузка идёт
 * последовательно через /api/upload, каждый файл валидируется на бэкенде
 * (тип + 5MB, см. src/lib/minio.ts) — здесь только UX-обёртка.
 */
export function ImageUploader({ bucket, images, onChange, maxFiles = 10 }: ImageUploaderProps) {
  const [isUploading, setIsUploading] = React.useState(false);
  const [dragIndex, setDragIndex] = React.useState<number | null>(null);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [] },
    maxSize: 5 * 1024 * 1024,
    disabled: isUploading || images.length >= maxFiles,
    onDrop: async (acceptedFiles, rejectedFiles) => {
      for (const rejection of rejectedFiles) {
        toast.error(`${rejection.file.name}: ${rejection.errors[0]?.message ?? "файл не подходит"}`);
      }
      if (acceptedFiles.length === 0) return;

      setIsUploading(true);
      const uploaded: UploadedImage[] = [];

      for (const file of acceptedFiles.slice(0, maxFiles - images.length)) {
        try {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("bucket", bucket);
          const res = await fetch("/api/upload", { method: "POST", body: formData });
          if (!res.ok) {
            const { error } = await res.json();
            toast.error(error ?? "Ошибка загрузки");
            continue;
          }
          uploaded.push(await res.json());
        } catch {
          toast.error(`Не удалось загрузить ${file.name}`);
        }
      }

      onChange([...images, ...uploaded]);
      setIsUploading(false);
    },
  });

  function removeImage(index: number) {
    onChange(images.filter((_, i) => i !== index));
  }

  function handleDrop(targetIndex: number) {
    if (dragIndex === null || dragIndex === targetIndex) return;
    const next = [...images];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved!);
    onChange(next);
    setDragIndex(null);
  }

  return (
    <div className="flex flex-col gap-3">
      {images.length > 0 && (
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
          {images.map((img, i) => (
            <div
              key={img.key}
              draggable
              onDragStart={() => setDragIndex(i)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(i)}
              className="group relative aspect-square cursor-grab overflow-hidden rounded-[var(--radius-sm)] border border-[var(--color-ink-200)] bg-[var(--color-ink-50)]"
            >
              <Image src={img.url} alt="" fill sizes="120px" className="object-cover" />
              {i === 0 && (
                <span className="absolute left-1 top-1 rounded-[3px] bg-[var(--color-brand-500)] px-1.5 py-0.5 text-[9px] font-medium text-white">
                  Главное
                </span>
              )}
              <button
                type="button"
                onClick={() => removeImage(i)}
                className="absolute right-1 top-1 flex size-5 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <X className="size-3" />
              </button>
              <div className="absolute bottom-1 right-1 text-white/70 opacity-0 group-hover:opacity-100">
                <GripVertical className="size-3.5" />
              </div>
            </div>
          ))}
        </div>
      )}

      {images.length < maxFiles && (
        <div
          {...getRootProps()}
          className={cn(
            "flex flex-col items-center justify-center gap-1.5 rounded-[var(--radius-md)] border-2 border-dashed p-6 text-center transition-colors",
            isDragActive ? "border-[var(--color-brand-500)] bg-[var(--color-brand-50)]" : "border-[var(--color-ink-200)] hover:border-[var(--color-ink-300)]"
          )}
        >
          <input {...getInputProps()} />
          {isUploading ? (
            <Loader2 className="size-5 animate-spin text-[var(--color-ink-400)]" />
          ) : (
            <Upload className="size-5 text-[var(--color-ink-400)]" />
          )}
          <p className="text-[13px] text-[var(--color-ink-600)]">
            {isUploading ? "Загрузка..." : "Перетащите изображения или нажмите для выбора"}
          </p>
          <p className="text-[11px] text-[var(--color-ink-400)]">JPG, PNG, WebP до 5MB, максимум {maxFiles} файлов</p>
        </div>
      )}
    </div>
  );
}
