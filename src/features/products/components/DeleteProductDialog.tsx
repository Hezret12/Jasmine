"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { productsApi } from "@/features/products/api";
import type { Product } from "@/features/products/types";

interface DeleteProductDialogProps {
  product: Product | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteProductDialog({ product, onOpenChange, onDeleted }: DeleteProductDialogProps) {
  return (
    <ConfirmDialog
      open={!!product}
      onOpenChange={onOpenChange}
      variant="destructive"
      title="Delete this product?"
      description={
        <>
          <span className="font-medium text-foreground">{product?.name}</span> will be removed from your catalog and
          storefront. Past orders keep their line items. Consider archiving instead if you might sell it again.
        </>
      }
      confirmLabel="Delete product"
      onConfirm={async () => {
        if (!product) return;
        try {
          await productsApi.remove(product.id);
          toast.success("Product deleted", { description: `${product.name} was removed from the catalog.` });
          onDeleted?.();
        } catch {
          toast.error("Couldn't delete product", { description: "Please try again." });
        }
      }}
    />
  );
}
