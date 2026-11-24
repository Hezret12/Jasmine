"use client";

import { useRef, useState } from "react";
import { UploadIcon } from "lucide-react";
import { toast } from "sonner";

import { uploadAdminFile, type UploadedFile } from "@/lib/upload";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";

interface UploadButtonProps {
  purpose: "image" | "document";
  accept: string;
  label: string;
  onUploaded: (file: UploadedFile) => void;
  disabled?: boolean;
}

/** A button that picks one file and uploads it to the media storage. */
export function UploadButton({ purpose, accept, label, onUploaded, disabled }: UploadButtonProps) {
  const { t } = useAdminI18n();
  const input = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function upload(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      onUploaded(await uploadAdminFile(file, purpose));
    } catch (error) {
      toast.error(t.shell.errors.upload, { description: error instanceof Error ? error.message : undefined });
    } finally {
      setUploading(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <>
      <input ref={input} type="file" accept={accept} className="sr-only" tabIndex={-1} onChange={(event) => upload(event.target.files?.[0])} />
      <Button type="button" size="lg" disabled={disabled || uploading} onClick={() => input.current?.click()} className="shadow-md shadow-primary/25">
        {uploading ? <Spinner /> : <UploadIcon />}
        {label}
      </Button>
    </>
  );
}
