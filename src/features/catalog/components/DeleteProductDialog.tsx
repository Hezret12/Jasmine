"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { catalogApi } from "@/features/catalog/api";
import type { Flavor } from "@/features/catalog/types";

interface DeleteProductDialogProps {
  flavor: Flavor | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteProductDialog({ flavor, onOpenChange, onDeleted }: DeleteProductDialogProps) {
  return (
    <ConfirmDialog
      open={!!flavor}
      onOpenChange={onOpenChange}
      variant="destructive"
      title="Delete this product?"
      description={
        <>
          <span className="font-medium text-foreground">{flavor?.name}</span> will be removed from the catalog in every
          language. This can&apos;t be undone — switch it to draft instead if you only want to hide it.
        </>
      }
      confirmLabel="Delete product"
      onConfirm={async () => {
        if (!flavor) return;
        try {
          await catalogApi.remove(flavor.slug);
          toast.success("Product deleted", { description: flavor.name });
          onDeleted?.();
        } catch {
          toast.error("Couldn't delete the product", { description: "Please try again." });
        }
      }}
    />
  );
}
