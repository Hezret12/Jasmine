import type { Option } from "@/lib/types";
import type { CertificateValidity } from "@/features/certificates/types";

/** A published certificate this close to its expiry date is flagged in the admin. */
export const EXPIRING_SOON_DAYS = 60;

/** Upload limits — checked in the browser now, and by the backend once uploads are stored. */
export const CERTIFICATE_FILE_MAX_BYTES = 10 * 1024 * 1024;
export const CERTIFICATE_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const CERTIFICATE_FILE_ACCEPT = CERTIFICATE_FILE_TYPES.join(",");

export const CERTIFICATE_VALIDITY_OPTIONS: Option<CertificateValidity>[] = [
  { value: "valid", label: "Valid" },
  { value: "expiring", label: "Expiring soon" },
  { value: "expired", label: "Expired" },
];
