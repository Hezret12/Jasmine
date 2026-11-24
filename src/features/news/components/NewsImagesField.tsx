"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useFormContext } from "react-hook-form";
import { ChevronLeftIcon, ChevronRightIcon, ImagePlusIcon, StarIcon, XIcon } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { newsApi } from "@/features/news/api";
import {
  NEWS_IMAGE_ACCEPT,
  NEWS_IMAGE_MAX_BYTES,
  NEWS_IMAGE_TYPES,
  NEWS_MAX_IMAGES,
} from "@/features/news/constants";
import type { NewsFormValues } from "@/features/news/schemas";

interface NewsImagesFieldProps {
  value: string[];
  onChange: (images: string[]) => void;
  onBlur?: () => void;
  invalid?: boolean;
}

const MAX_MB = NEWS_IMAGE_MAX_BYTES / 1024 / 1024;

/** Small round action button laid over a photo tile. */
function TileAction({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      className="grid size-7 place-items-center rounded-full bg-background/90 text-foreground shadow-sm ring-1 ring-border backdrop-blur transition-colors outline-none hover:bg-background hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-3.5"
    >
      {children}
      <span className="sr-only">{label}</span>
    </button>
  );
}

/**
 * Article photos: up to `NEWS_MAX_IMAGES`, the first one is the cover. Photos are uploaded
 * from the computer (button or drag-and-drop), and can
 * be reordered, promoted to cover or removed.
 */
export function NewsImagesField({ value, onChange, onBlur, invalid }: NewsImagesFieldProps) {
  const { getValues } = useFormContext<NewsFormValues>();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const { t, fmt } = useAdminI18n();
  const p = t.news.photos;

  const slotsLeft = NEWS_MAX_IMAGES - value.length - uploading;

  const update = (images: string[]) => {
    onChange(images);
    onBlur?.();
  };

  const move = (from: number, to: number) => {
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    update(next);
  };

  async function addFiles(files: File[]) {
    const valid = files.filter((file) => {
      if (!NEWS_IMAGE_TYPES.includes(file.type)) {
        toast.error(fmt(p.onlyImages, { file: file.name }));
        return false;
      }
      if (file.size > NEWS_IMAGE_MAX_BYTES) {
        toast.error(fmt(p.tooLarge, { file: file.name, size: MAX_MB }));
        return false;
      }
      return true;
    });
    if (valid.length > slotsLeft) {
      toast.warning(fmt(p.tooMany, { max: NEWS_MAX_IMAGES, skipped: valid.length - Math.max(slotsLeft, 0) }));
    }
    const accepted = valid.slice(0, Math.max(slotsLeft, 0));
    if (accepted.length === 0) return;

    setUploading((count) => count + accepted.length);
    try {
      const urls = await Promise.all(accepted.map((file) => newsApi.uploadImage(file)));
      // Append to the current list: the editor may have reordered or removed photos meanwhile.
      update([...getValues("images"), ...urls].slice(0, NEWS_MAX_IMAGES));
    } catch {
      toast.error(p.uploadFailed);
    } finally {
      setUploading((count) => count - accepted.length);
    }
  }

  return (
    <div className="grid gap-3">
      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-2.5">
          {value.map((src, index) => (
            <li
              key={src}
              className={cn(
                "group relative overflow-hidden rounded-xl border bg-muted",
                index === 0 ? "col-span-2 aspect-[16/10]" : "aspect-[4/3]",
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes={index === 0 ? "(min-width: 1024px) 380px, 100vw" : "(min-width: 1024px) 190px, 50vw"}
                className="object-cover"
              />
              <span
                className={cn(
                  "absolute top-2 left-2 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold shadow-sm",
                  index === 0 ? "bg-primary text-primary-foreground" : "bg-background/90 text-foreground ring-1 ring-border",
                )}
              >
                {index === 0 && <StarIcon aria-hidden className="size-3 fill-current" />}
                {index === 0 ? p.cover : index + 1}
              </span>
              <div className="absolute top-2 right-2 flex gap-1">
                {index > 0 && (
                  <TileAction label={p.makeCover} onClick={() => move(index, 0)}>
                    <StarIcon />
                  </TileAction>
                )}
                <TileAction label={p.remove} onClick={() => update(value.filter((_, i) => i !== index))}>
                  <XIcon />
                </TileAction>
              </div>
              {value.length > 1 && (
                <div className="absolute right-2 bottom-2 flex gap-1">
                  {index > 0 && (
                    <TileAction label={p.earlier} onClick={() => move(index, index - 1)}>
                      <ChevronLeftIcon />
                    </TileAction>
                  )}
                  {index < value.length - 1 && (
                    <TileAction label={p.later} onClick={() => move(index, index + 1)}>
                      <ChevronRightIcon />
                    </TileAction>
                  )}
                </div>
              )}
            </li>
          ))}
          {Array.from({ length: uploading }, (_, index) => (
            <li key={`uploading-${index}`} className="grid aspect-[4/3] place-items-center rounded-xl border border-dashed bg-muted/60">
              <Spinner className="text-muted-foreground" />
              <span className="sr-only">{p.uploading}</span>
            </li>
          ))}
        </ul>
      )}

      {slotsLeft > 0 && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragOver(false);
            void addFiles(Array.from(event.dataTransfer.files));
          }}
          className={cn(
            "flex flex-col items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors outline-none hover:border-primary/60 hover:bg-primary/5 focus-visible:ring-[3px] focus-visible:ring-ring/50",
            dragOver ? "border-primary bg-primary/5" : "border-border",
            invalid && "border-destructive/60",
            value.length === 0 && "py-10",
          )}
        >
          <ImagePlusIcon aria-hidden className="size-6 text-primary" />
          <span className="text-sm font-semibold">{p.upload}</span>
          <span className="text-xs text-muted-foreground">{fmt(p.uploadHint, { size: MAX_MB })}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept={NEWS_IMAGE_ACCEPT}
        multiple
        hidden
        onChange={(event) => {
          void addFiles(Array.from(event.target.files ?? []));
          event.target.value = "";
        }}
      />


      <p className="text-xs text-muted-foreground tabular-nums">
        {fmt(p.count, { count: value.length, max: NEWS_MAX_IMAGES })}
      </p>
    </div>
  );
}
