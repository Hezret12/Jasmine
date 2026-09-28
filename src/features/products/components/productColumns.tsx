import Link from "next/link";
import { CopyIcon, EyeIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { formatCurrency, formatDate } from "@/lib/format";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { getCategoryLabel } from "@/features/products/constants";
import { ProductIdentity, ProductStatusBadge, StockIndicator } from "@/features/products/components/ProductBadges";
import type { Product } from "@/features/products/types";

interface Options {
  onDelete: (product: Product) => void;
  onDuplicate: (product: Product) => void;
}

export function getProductColumns({ onDelete, onDuplicate }: Options): DataTableColumn<Product>[] {
  return [
    {
      id: "name",
      header: "Product",
      sortable: true,
      mobile: "primary",
      className: "min-w-64",
      cell: (product) => (
        <Link
          href={`/admin/products/${product.id}`}
          className="block rounded-md outline-none hover:[&_span:first-child]:text-primary focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <ProductIdentity product={product} />
        </Link>
      ),
    },
    {
      id: "category",
      header: "Category",
      sortable: true,
      className: "hidden lg:table-cell",
      cell: (product) => <span className="text-muted-foreground">{getCategoryLabel(product.category)}</span>,
    },
    { id: "status", header: "Status", sortable: true, cell: (product) => <ProductStatusBadge status={product.status} /> },
    {
      id: "price",
      header: "Price",
      sortable: true,
      className: "text-right",
      cell: (product) => (
        <div className="grid leading-tight md:justify-items-end">
          <span className="font-medium tabular-nums">{formatCurrency(product.price)}</span>
          {product.compareAtPrice && (
            <span className="text-xs text-muted-foreground tabular-nums line-through">{formatCurrency(product.compareAtPrice)}</span>
          )}
        </div>
      ),
    },
    { id: "stock", header: "Stock", sortable: true, cell: (product) => <StockIndicator product={product} /> },
    {
      id: "updatedAt",
      header: "Updated",
      sortable: true,
      className: "hidden xl:table-cell",
      cell: (product) => <span className="text-muted-foreground">{formatDate(product.updatedAt)}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (product) => (
        <RowActions
          label={`Actions for ${product.name}`}
          actions={[
            { label: "View details", icon: EyeIcon, href: `/admin/products/${product.id}` },
            { label: "Edit", icon: PencilIcon, href: `/admin/products/${product.id}/edit` },
            { label: "Duplicate", icon: CopyIcon, onSelect: () => onDuplicate(product) },
            { label: "Delete", icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(product) },
          ]}
        />
      ),
    },
  ];
}
