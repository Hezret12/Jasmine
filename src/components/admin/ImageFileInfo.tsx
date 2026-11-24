"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";

interface Info {
  url: string;
  type?: string;
  bytes?: number;
  width?: number;
  height?: number;
}

/** `image/jpeg` → `JPEG`, `image/svg+xml` → `SVG`. */
const typeLabel = (mime: string) => mime.replace(/^image\//, "").replace(/\+xml$/, "").toUpperCase();

/** `245760` → `240 KB`, `3407872` → `3.3 MB`. */
function fileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/**
 * A small line with a photo's format, file size and pixel size, e.g.
 * `JPEG · 240 KB · 1333×1000 px`. Read from the file itself, so it works for saved
 * photos as well as fresh uploads. Shows nothing until something is known.
 */
export function ImageFileInfo({ url, className }: { url: string | undefined; className?: string }) {
  const [info, setInfo] = useState<Info | null>(null);

  useEffect(() => {
    if (!url) return;
    let active = true;
    const update = (patch: Omit<Info, "url">) => active && setInfo((current) => ({ ...(current?.url === url ? current : {}), ...patch, url }));

    fetch(url, { method: "HEAD" })
      .then((response) => {
        if (!response.ok) return;
        // Uploads report their size in X-File-Size (an empty HEAD response loses Content-Length).
        const length = Number(response.headers.get("content-length") || response.headers.get("x-file-size"));
        update({ type: response.headers.get("content-type")?.split(";")[0] ?? undefined, bytes: length > 0 ? length : undefined });
      })
      .catch(() => undefined);

    const image = new window.Image();
    image.onload = () => update({ width: image.naturalWidth, height: image.naturalHeight });
    image.src = url;

    return () => {
      active = false;
      image.onload = null;
    };
  }, [url]);

  if (!url || info?.url !== url) return null;
  const parts = [
    info.type && typeLabel(info.type),
    info.bytes !== undefined && fileSize(info.bytes),
    info.width && info.height && `${info.width}×${info.height} px`,
  ].filter(Boolean);
  if (parts.length === 0) return null;

  return <p className={cn("text-xs text-muted-foreground tabular-nums", className)}>{parts.join(" · ")}</p>;
}
