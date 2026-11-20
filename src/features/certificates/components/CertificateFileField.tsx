"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ExternalLinkIcon, FileUpIcon, RefreshCwIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { cn } from "@/lib/utils";
import { PdfPages } from "@/components/shared/PdfPages";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { certificatesApi } from "@/features/certificates/api";
import { CERTIFICATE_FILE_ACCEPT, CERTIFICATE_FILE_MAX_BYTES, CERTIFICATE_FILE_TYPES } from "@/features/certificates/constants";
import type { CertificateFile } from "@/features/certificates/types";
import { formatFileSize } from "@/features/certificates/utils";

interface CertificateFileFieldProps {
  value: CertificateFile | null;
  onChange: (file: CertificateFile | null) => void;
  onBlur?: () => void;
  invalid?: boolean;
}

const MAX_MB = CERTIFICATE_FILE_MAX_BYTES / 1024 / 1024;

/**
 * The certificate document: one image scan or PDF, uploaded from the computer (button or
 * drag-and-drop). Shows the document itself so the editor can check it before publishing.
 */
export function CertificateFileField({ value, onChange, onBlur, invalid }: CertificateFileFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [dragOver, setDragOver] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    if (!CERTIFICATE_FILE_TYPES.includes(file.type)) {
      toast.error("Unsupported file", { description: `${file.name} — use a PDF or a JPG, PNG or WebP scan.` });
      return;
    }
    if (file.size > CERTIFICATE_FILE_MAX_BYTES) {
      toast.error("File is too large", { description: `${file.name} is ${formatFileSize(file.size)} — the limit is ${MAX_MB} MB.` });
      return;
    }
    setUploading(true);
    try {
      onChange(await certificatesApi.uploadFile(file));
      onBlur?.();
    } catch {
      toast.error("Couldn't upload the file", { description: "Please try again." });
    } finally {
      setUploading(false);
    }
  }

  const input = (
    <input
      ref={inputRef}
      type="file"
      accept={CERTIFICATE_FILE_ACCEPT}
      hidden
      onChange={(event) => {
        void upload(event.target.files?.[0]);
        event.target.value = "";
      }}
    />
  );

  if (uploading) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-12 text-center text-sm text-muted-foreground">
        <Spinner />
        Uploading…
      </div>
    );
  }

  if (!value) {
    return (
      <>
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
            void upload(event.dataTransfer.files[0]);
          }}
          className={cn(
            "flex w-full flex-col items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-12 text-center transition-colors outline-none hover:border-primary/60 hover:bg-primary/5 focus-visible:ring-[3px] focus-visible:ring-ring/50",
            dragOver ? "border-primary bg-primary/5" : invalid ? "border-destructive/60" : "border-border",
          )}
        >
          <FileUpIcon aria-hidden className="size-7 text-primary" />
          <span className="text-sm font-semibold">Upload the certificate</span>
          <span className="text-xs text-muted-foreground">Click or drop a file here · PDF, JPG, PNG or WebP up to {MAX_MB} MB</span>
        </button>
        {input}
      </>
    );
  }

  return (
    <div className="grid gap-3">
      <div className="overflow-hidden rounded-xl border bg-muted/60">
        {value.kind === "pdf" ? (
          // Same page rendering visitors see on the site.
          <div className="relative aspect-[1/1.2] w-full">
            <div className="absolute inset-3">
              <PdfPages
                url={value.url}
                title={value.name}
                previewUrl={value.previewUrl}
                loadingLabel="Loading PDF…"
                fallback="This PDF can't be previewed. Check it with “Open in a new tab”."
              />
            </div>
          </div>
        ) : (
          <div className="relative aspect-[1/1.2] w-full">
            <Image src={value.url} alt={value.name} fill sizes="(min-width: 1024px) 380px, 100vw" className="object-contain p-3" />
          </div>
        )}
      </div>
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 text-sm">
          <p className="truncate font-medium">{value.name}</p>
          <p className="text-xs text-muted-foreground">
            {value.kind === "pdf" ? "PDF" : "Image"} · {formatFileSize(value.size)}
          </p>
        </div>
        <div className="flex shrink-0 gap-1">
          <Button type="button" variant="ghost" size="icon" asChild>
            <a href={value.url} target="_blank" rel="noreferrer" title="Open in a new tab">
              <ExternalLinkIcon />
              <span className="sr-only">Open in a new tab</span>
            </a>
          </Button>
          <Button type="button" variant="ghost" size="icon" title="Replace file" onClick={() => inputRef.current?.click()}>
            <RefreshCwIcon />
            <span className="sr-only">Replace file</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            title="Remove file"
            className="text-destructive hover:text-destructive"
            onClick={() => {
              onChange(null);
              onBlur?.();
            }}
          >
            <Trash2Icon />
            <span className="sr-only">Remove file</span>
          </Button>
        </div>
      </div>
      {input}
    </div>
  );
}
