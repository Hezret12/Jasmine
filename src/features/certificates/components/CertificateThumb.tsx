import Image from "next/image";
import { FileTextIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { CertificateFile } from "@/features/certificates/types";

interface CertificateThumbProps {
  file: CertificateFile;
  sizes: string;
  /** Describes the scan for search engines; leave empty where a label already names it. */
  alt?: string;
  className?: string;
}

/**
 * The document as a sheet of paper: the scan for images, the rendered first page for PDFs,
 * or a PDF placeholder until the backend has produced one.
 */
export function CertificateThumb({ file, sizes, alt = "", className }: CertificateThumbProps) {
  const src = file.kind === "image" ? file.url : file.previewUrl;

  return (
    <span className={cn("relative block aspect-[1/1.414] overflow-hidden rounded-[3px] bg-white shadow-md ring-1 ring-black/10", className)}>
      {src ? (
        <Image src={src} alt={alt} fill sizes={sizes} className="object-cover object-top" />
      ) : (
        <span className="grid size-full place-items-center bg-gradient-to-b from-white to-slate-100 text-slate-500">
          <FileTextIcon aria-hidden className="size-1/3" strokeWidth={1.25} />
        </span>
      )}
      {file.kind === "pdf" && (
        <span className="absolute right-1 bottom-1 rounded-[3px] bg-red-600 px-1 text-[9px] leading-3.5 font-bold text-white">PDF</span>
      )}
    </span>
  );
}
