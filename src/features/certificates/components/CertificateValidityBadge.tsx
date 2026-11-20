import { Badge } from "@/components/ui/badge";
import type { Certificate } from "@/features/certificates/types";
import { certificateValidity, daysUntil } from "@/features/certificates/utils";

/** Validity in the admin: "Valid", "Expires in 45 days" or "Expired". */
export function CertificateValidityBadge({ certificate }: { certificate: Pick<Certificate, "expiresAt"> }) {
  const validity = certificateValidity(certificate);

  if (validity === "expired") {
    return (
      <Badge variant="destructive" className="gap-1.5">
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        Expired
      </Badge>
    );
  }
  if (validity === "expiring" && certificate.expiresAt) {
    const days = daysUntil(certificate.expiresAt);
    return (
      <Badge variant="warning" className="gap-1.5">
        <span aria-hidden className="size-1.5 rounded-full bg-current" />
        {days === 0 ? "Expires today" : `Expires in ${days} ${days === 1 ? "day" : "days"}`}
      </Badge>
    );
  }
  return (
    <Badge variant="success" className="gap-1.5">
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {certificate.expiresAt ? "Valid" : "No expiry"}
    </Badge>
  );
}
