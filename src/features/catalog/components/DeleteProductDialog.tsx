"use client";

import { toast } from "sonner";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { catalogApi } from "@/features/catalog/api";
import type { Flavor } from "@/features/catalog/types";

interface DeleteProductDialogProps {
  flavor: Flavor | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteProductDialog({ flavor, onOpenChange, onDeleted }: DeleteProductDialogProps) {
  const { t, rich } = useAdminI18n();
  const r = t.catalog.remove;
  return (
    <ConfirmDialog
      open={!!flavor}
      onOpenChange={onOpenChange}
      variant="destructive"
      title={r.title}
      description={rich(r.text, { name: <span className="font-medium text-foreground">{flavor?.name}</span> })}
      confirmLabel={r.confirm}
      onConfirm={async () => {
        if (!flavor) return;
        try {
          await catalogApi.remove(flavor.slug);
          toast.success(r.deleted, { description: flavor.name });
          onDeleted?.();
        } catch {
          toast.error(r.failed, { description: t.shell.toasts.tryAgain });
        }
      }}
    />
  );
}
