import Image from "next/image";
import Link from "next/link";
import { ExternalLinkIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { defaultLocale, localizePath } from "@/i18n/config";
import { inLocale } from "@/lib/localized";
import { sitePaths } from "@/config/site";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { PublishStatusBadge } from "@/components/shared/PublishStatusBadge";
import type { AdminI18n } from "@/components/admin/AdminI18nProvider";
import type { Flavor } from "@/features/catalog/types";

export const productEditHref = (flavor: Pick<Flavor, "slug">) => `/admin/products/${encodeURIComponent(flavor.slug)}/edit`;

/** Bottle thumbnail with the product name and its Russian tagline. */
export function ProductIdentity({ flavor }: { flavor: Pick<Flavor, "image" | "name" | "subtitle" | "accent"> }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="relative block size-11 shrink-0 overflow-hidden rounded-lg border bg-muted">
        <Image src={flavor.image} alt="" fill sizes="44px" className="object-cover" />
      </span>
      <div className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{flavor.name}</span>
        <span className="truncate text-xs text-muted-foreground">{inLocale(flavor.subtitle, "ru")}</span>
      </div>
    </div>
  );
}

interface Options {
  onDelete: (flavor: Flavor) => void;
  i18n: AdminI18n;
}

export function getProductColumns({ onDelete, i18n }: Options): DataTableColumn<Flavor>[] {
  const { locale, t, fmt } = i18n;
  const c = t.catalog.columns;
  return [
    {
      id: "name",
      header: c.product,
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
      header: c.category,
      sortable: true,
      cell: (flavor) => (
        <span className="inline-flex items-center gap-2 text-muted-foreground">
          <span aria-hidden className="size-2.5 rounded-full" style={{ backgroundColor: flavor.accent }} />
          {inLocale(flavor.category.name, locale)}
        </span>
      ),
    },
    { id: "status", header: c.status, sortable: true, cell: (flavor) => <PublishStatusBadge status={flavor.status} /> },
    {
      id: "ingredients",
      header: c.ingredients,
      className: "hidden max-w-72 xl:table-cell",
      mobile: "hidden",
      cell: (flavor) => <span className="block truncate text-muted-foreground">{flavor.ingredients[locale]}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">{c.actions}</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (flavor) => (
        <RowActions
          label={fmt(t.shell.actions.actionsFor, { name: flavor.name })}
          actions={[
            { label: t.shell.actions.edit, icon: PencilIcon, href: productEditHref(flavor) },
            {
              label: t.shell.publishing.viewOnSite,
              icon: ExternalLinkIcon,
              href: `${localizePath(defaultLocale, sitePaths.catalog)}#${flavor.slug}`,
              disabled: flavor.status !== "published",
            },
            { label: t.shell.actions.delete, icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(flavor) },
          ]}
        />
      ),
    },
  ];
}
