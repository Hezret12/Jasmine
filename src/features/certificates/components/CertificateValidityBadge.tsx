"use client";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { Badge } from "@/components/ui/badge";
import type { Certificate } from "@/features/certificates/types";
import { certificateValidity, daysUntil } from "@/features/certificates/utils";

/** Validity in the admin: "Valid", "Expires in 45 days" or "Expired". */
export function CertificateValidityBadge({ certificate }: { certificate: Pick<Certificate, "expiresAt"> }) {
  const { t, plural } = useAdminI18n();
  const v = t.certificates.validity;
  const validity = certificateValidity(certificate);

  let variant: "destructive" | "warning" | "success" = "success";
  let label: string = certificate.expiresAt ? v.valid : v.noExpiry;
  if (validity === "expired") {
    variant = "destructive";
    label = v.expired;
  } else if (validity === "expiring" && certificate.expiresAt) {
    const days = daysUntil(certificate.expiresAt);
    variant = "warning";
    label = days === 0 ? v.expiresToday : plural(days, v.expiresIn);
  }

  return (
    <Badge variant={variant} className="gap-1.5">
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  );
}
