"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { usersApi } from "@/features/users/api";
import type { User } from "@/features/users/types";

interface DeleteUserDialogProps {
  user: User | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteUserDialog({ user, onOpenChange, onDeleted }: DeleteUserDialogProps) {
  const name = user ? `${user.firstName} ${user.lastName}` : "";

  const handleConfirm = async () => {
    if (!user) return;
    try {
      await usersApi.remove(user.id);
      toast.success("User deleted", { description: `${name} no longer has access.` });
      onDeleted?.();
    } catch {
      toast.error("Couldn't delete user", { description: "Please try again in a moment." });
    }
  };

  return (
    <ConfirmDialog
      open={!!user}
      onOpenChange={onOpenChange}
      variant="destructive"
      title="Delete this user?"
      description={
        <>
          <span className="font-medium text-foreground">{name}</span> will lose access to the admin immediately. Content they
          created stays on the site. This action can&apos;t be undone.
        </>
      }
      confirmLabel="Delete user"
      onConfirm={handleConfirm}
    />
  );
}
