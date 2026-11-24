import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import type { Option } from "@/lib/types";
import type { CertificateValidity } from "@/features/certificates/types";

/** A published certificate this close to its expiry date is flagged in the admin. */
export const EXPIRING_SOON_DAYS = 60;

/** Upload limits — checked in the browser now, and by the backend once uploads are stored. */
export const CERTIFICATE_FILE_MAX_BYTES = 10 * 1024 * 1024;
export const CERTIFICATE_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export const CERTIFICATE_FILE_ACCEPT = CERTIFICATE_FILE_TYPES.join(",");

export const validityOptions = (v: AdminDictionary["certificates"]["validity"]): Option<CertificateValidity>[] => [
  { value: "valid", label: v.valid },
  { value: "expiring", label: v.expiring },
  { value: "expired", label: v.expired },
];
