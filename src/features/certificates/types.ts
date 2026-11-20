import type { Localized } from "@/i18n/config";
import type { PublishStatus } from "@/lib/publish-status";

export type CertificateFileKind = "image" | "pdf";

/** The certificate document itself: a scan (image) or the PDF issued by the certification body. */
export interface CertificateFile {
  url: string;
  /** Original file name, kept for downloads. */
  name: string;
  kind: CertificateFileKind;
  /** Size in bytes. */
  size: number;
  /** First page as an image, for PDF thumbnails (the backend will render it on upload). */
  previewUrl?: string;
}

export interface Certificate {
  id: string;
  /** Drafts are only visible in the admin. */
  status: PublishStatus;
  /** Standard shown as the card title, e.g. `ISO 22000:2018` or `TDS`. */
  code: string;
  /** Certificate number as printed on the document. */
  number: string;
  /** Certification body that issued it. */
  issuer: string;
  /** ISO dates (YYYY-MM-DD). `expiresAt: null` means the certificate has no expiry date. */
  issuedAt: string;
  expiresAt: string | null;
  name: Localized;
  description: Localized;
  file: CertificateFile;
}

/** Derived from `expiresAt` and today's date. */
export type CertificateValidity = "valid" | "expiring" | "expired";

export type CertificateFilters = {
  status: PublishStatus | "all";
  validity: CertificateValidity | "all";
};
