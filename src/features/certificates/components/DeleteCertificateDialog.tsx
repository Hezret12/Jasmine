"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { certificatesApi } from "@/features/certificates/api";
import type { Certificate } from "@/features/certificates/types";

interface DeleteCertificateDialogProps {
  certificate: Certificate | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteCertificateDialog({ certificate, onOpenChange, onDeleted }: DeleteCertificateDialogProps) {
  return (
    <ConfirmDialog
      open={!!certificate}
      onOpenChange={onOpenChange}
      variant="destructive"
      title="Delete this certificate?"
      description={
        <>
          <span className="font-medium text-foreground">
            {certificate?.code} · {certificate?.number}
          </span>{" "}
          and its document will be removed from the site in every language. This can&apos;t be undone — switch it to draft
          instead if you only want to hide it.
        </>
      }
      confirmLabel="Delete certificate"
      onConfirm={async () => {
        if (!certificate) return;
        try {
          await certificatesApi.remove(certificate.id);
          toast.success("Certificate deleted", { description: `${certificate.code} · ${certificate.number}` });
          onDeleted?.();
        } catch {
          toast.error("Couldn't delete the certificate", { description: "Please try again." });
        }
      }}
    />
  );
}
