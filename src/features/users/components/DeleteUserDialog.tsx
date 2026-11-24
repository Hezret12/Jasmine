"use client";

import { toast } from "sonner";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { usersApi } from "@/features/users/api";
import type { User } from "@/features/users/types";

interface DeleteUserDialogProps {
  user: User | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteUserDialog({ user, onOpenChange, onDeleted }: DeleteUserDialogProps) {
  const { t, fmt, rich } = useAdminI18n();
  const r = t.users.remove;
  const name = user?.name ?? "";

  const handleConfirm = async () => {
    if (!user) return;
    try {
      await usersApi.remove(user.id);
      toast.success(r.deleted, { description: fmt(r.deletedText, { name }) });
      onDeleted?.();
    } catch (error) {
      toast.error(r.failed, { description: error instanceof Error ? error.message : t.shell.toasts.tryAgainLater });
    }
  };

  return (
    <ConfirmDialog
      open={!!user}
      onOpenChange={onOpenChange}
      variant="destructive"
      title={r.title}
      description={rich(r.text, { name: <span className="font-medium text-foreground">{name}</span> })}
      confirmLabel={r.confirm}
      onConfirm={handleConfirm}
    />
  );
}
