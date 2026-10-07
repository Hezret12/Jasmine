import Image from "next/image";
import Link from "next/link";
import { ExternalLinkIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { defaultLocale, localizePath } from "@/i18n/config";
import { sitePaths } from "@/config/site";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { PublishStatusBadge } from "@/components/shared/PublishStatusBadge";
import { getFlavorCategoryLabel } from "@/features/catalog/constants";
import type { Flavor } from "@/features/catalog/types";

export const productEditHref = (flavor: Pick<Flavor, "slug">) => `/admin/products/${flavor.slug}/edit`;

/** Bottle thumbnail with the product name and its Russian tagline. */
export function ProductIdentity({ flavor }: { flavor: Pick<Flavor, "image" | "name" | "subtitle" | "accent"> }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="relative block size-11 shrink-0 overflow-hidden rounded-lg border bg-muted">
        <Image src={flavor.image} alt="" fill sizes="44px" className="object-cover" />
      </span>
      <div className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{flavor.name}</span>
        <span className="truncate text-xs text-muted-foreground">{flavor.subtitle.ru}</span>
      </div>
    </div>
  );
}

interface Options {
  onDelete: (flavor: Flavor) => void;
}

export function getProductColumns({ onDelete }: Options): DataTableColumn<Flavor>[] {
  return [
    {
      id: "name",
      header: "Product",
      sortable: true,
      mobile: "primary",
      className: "min-w-64",
      cell: (flavor) => (
        <Link
          href={productEditHref(flavor)}
          className="block rounded-md outline-none hover:[&_span.font-medium]:text-primary focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <ProductIdentity flavor={flavor} />
        </Link>
      ),
    },
    {
      id: "category",
      header: "Category",
      sortable: true,
      cell: (flavor) => (
        <span className="inline-flex items-center gap-2 text-muted-foreground">
          <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: flavor.accent }} />
          {getFlavorCategoryLabel(flavor.category)}
        </span>
      ),
    },
    { id: "status", header: "Status", sortable: true, cell: (flavor) => <PublishStatusBadge status={flavor.status} /> },
    {
      id: "ingredients",
      header: "Ingredients",
      className: "hidden max-w-72 xl:table-cell",
      mobile: "hidden",
      cell: (flavor) => <span className="block truncate text-muted-foreground">{flavor.ingredients.ru}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (flavor) => (
        <RowActions
          label={`Actions for ${flavor.name}`}
          actions={[
            { label: "Edit", icon: PencilIcon, href: productEditHref(flavor) },
            {
              label: "View on site",
              icon: ExternalLinkIcon,
              href: `${localizePath(defaultLocale, sitePaths.catalog)}#${flavor.slug}`,
              disabled: flavor.status !== "published",
            },
            { label: "Delete", icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(flavor) },
          ]}
        />
      ),
    },
  ];
}
