import { todayIsoDate } from "@/features/news/utils";
import { EXPIRING_SOON_DAYS } from "@/features/certificates/constants";
import type { Certificate, CertificateValidity } from "@/features/certificates/types";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days from `today` until `isoDate` (negative once it has passed). */
export function daysUntil(isoDate: string, today = todayIsoDate()) {
  return Math.round((Date.parse(isoDate) - Date.parse(today)) / DAY_MS);
}

/** A certificate stays valid through its expiry date and expires the day after. */
export function certificateValidity(certificate: Pick<Certificate, "expiresAt">, today = todayIsoDate()): CertificateValidity {
  if (!certificate.expiresAt) return "valid";
  const days = daysUntil(certificate.expiresAt, today);
  if (days < 0) return "expired";
  return days <= EXPIRING_SOON_DAYS ? "expiring" : "valid";
}

/** Shown on the site: published and not expired. Expired certificates drop off automatically. */
export function isCertificatePublic(certificate: Certificate, today = todayIsoDate()) {
  return certificate.status === "published" && certificateValidity(certificate, today) !== "expired";
}

/** `1536000` → `1.5 MB`. */
export function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
