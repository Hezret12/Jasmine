import Image from "next/image";

import { cn } from "@/lib/utils";
import { formatNumber } from "@/lib/format";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { PRODUCT_CATEGORY_META, PRODUCT_STATUS_CONFIG } from "@/features/products/constants";
import type { Product, ProductCategory, ProductStatus } from "@/features/products/types";

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return <StatusBadge status={status} config={PRODUCT_STATUS_CONFIG} />;
}

/** Product photo, or the category icon on a tinted tile when there is none. */
export function ProductThumb({ category, image, className }: { category: ProductCategory; image?: string | null; className?: string }) {
  const { icon: Icon, className: tint } = PRODUCT_CATEGORY_META[category];

  if (image) {
    return (
      <span className={cn("relative block size-10 shrink-0 overflow-hidden rounded-lg border bg-muted", className)}>
        <Image src={image} alt="" fill sizes="128px" className="object-cover" />
      </span>
    );
  }

  return (
    <span className={cn("grid size-10 shrink-0 place-items-center rounded-lg border border-black/5", tint, className)}>
      <Icon className="size-[45%]" strokeWidth={1.75} />
    </span>
  );
}

export function ProductIdentity({ product }: { product: Pick<Product, "name" | "sku" | "category" | "image"> }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <ProductThumb category={product.category} image={product.image} />
      <div className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{product.name}</span>
        <span className="truncate font-mono text-xs text-muted-foreground">{product.sku}</span>
      </div>
    </div>
  );
}

/** Stock count with a colour-coded dot: in stock / low / out. */
export function StockIndicator({ product }: { product: Pick<Product, "stock" | "inventoryStatus"> }) {
  const tone = {
    in_stock: "bg-success",
    low_stock: "bg-warning",
    out_of_stock: "bg-destructive",
  }[product.inventoryStatus];

  const label = product.inventoryStatus === "out_of_stock" ? "Out of stock" : `${formatNumber(product.stock)} in stock`;

  return (
    <span className="inline-flex items-center gap-2 tabular-nums">
      <span aria-hidden className={cn("size-2 rounded-full", tone)} />
      <span className={cn(product.inventoryStatus === "out_of_stock" && "text-muted-foreground")}>{label}</span>
      {product.inventoryStatus === "low_stock" && <span className="text-xs font-medium text-warning-foreground">Low</span>}
    </span>
  );
}
