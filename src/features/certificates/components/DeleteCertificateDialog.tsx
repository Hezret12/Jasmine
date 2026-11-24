"use client";

import { toast } from "sonner";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { certificatesApi } from "@/features/certificates/api";
import type { Certificate } from "@/features/certificates/types";

interface DeleteCertificateDialogProps {
  certificate: Certificate | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteCertificateDialog({ certificate, onOpenChange, onDeleted }: DeleteCertificateDialogProps) {
  const { t, rich } = useAdminI18n();
  const r = t.certificates.remove;
  const label = certificate ? `${certificate.code} · ${certificate.number}` : "";

  return (
    <ConfirmDialog
      open={!!certificate}
      onOpenChange={onOpenChange}
      variant="destructive"
      title={r.title}
      description={rich(r.text, { name: <span className="font-medium text-foreground">{label}</span> })}
      confirmLabel={r.confirm}
      onConfirm={async () => {
        if (!certificate) return;
        try {
          await certificatesApi.remove(certificate.id);
          toast.success(r.deleted, { description: label });
          onDeleted?.();
        } catch {
          toast.error(r.failed, { description: t.shell.toasts.tryAgain });
        }
      }}
    />
  );
}
