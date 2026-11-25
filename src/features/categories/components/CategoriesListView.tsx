"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PencilIcon, PlusIcon, SearchXIcon, TagIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";

import { useTableState } from "@/hooks/use-table-state";
import { inLocale } from "@/lib/localized";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { DataTable, type DataTableColumn } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { RowActions } from "@/components/admin/RowActions";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { ErrorState } from "@/components/shared/ErrorState";
import { SearchInput } from "@/components/shared/SearchInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { categoriesApi } from "@/features/categories/api";
import { useCategoryList } from "@/features/categories/hooks";
import type { CategoryWithCount } from "@/features/categories/types";

const CREATE_HREF = "/admin/categories/create";
const editHref = (category: Pick<CategoryWithCount, "id">) => `/admin/categories/${category.id}/edit`;

function CreateButton() {
  const { t } = useAdminI18n();
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        {t.categories.list.add}
      </Link>
    </Button>
  );
}

export function CategoriesListView() {
  const i18n = useAdminI18n();
  const { locale, t, fmt, plural, rich } = i18n;
  const c = t.categories;
  const l = c.list;
  const table = useTableState({ initialFilters: {} as Record<string, never> });
  const list = useCategoryList(table.query);
  const [toDelete, setToDelete] = useState<CategoryWithCount | null>(null);

  const columns = useMemo<DataTableColumn<CategoryWithCount>[]>(
    () => [
      {
        id: "name",
        header: c.columns.name,
        mobile: "primary",
        className: "min-w-56",
        cell: (category) => (
          <Link href={editHref(category)} className="grid rounded-md leading-tight outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/40">
            <span className="font-medium">{inLocale(category.name, locale)}</span>
            <span className="font-mono text-xs text-muted-foreground">{category.slug}</span>
          </Link>
        ),
      },
      {
        id: "names",
        header: [t.shell.languages.tk, t.shell.languages.ru, t.shell.languages.en].join(" · "),
        className: "hidden lg:table-cell",
        mobile: "hidden",
        cell: (category) => <span className="text-muted-foreground">{[category.name.tk, category.name.ru, category.name.en].join(" · ")}</span>,
      },
      {
        id: "products",
        header: c.columns.products,
        cell: (category) => <span className="tabular-nums">{plural(category.productCount, c.productCount)}</span>,
      },
      { id: "order", header: c.columns.order, cell: (category) => <span className="tabular-nums text-muted-foreground">{category.sortOrder}</span> },
      {
        id: "actions",
        header: <span className="sr-only">{c.columns.actions}</span>,
        mobile: "actions",
        className: "w-12 text-right",
        cell: (category) => (
          <RowActions
            label={fmt(t.shell.actions.actionsFor, { name: inLocale(category.name, locale) })}
            actions={[
              { label: t.shell.actions.edit, icon: PencilIcon, href: editHref(category) },
              { label: t.shell.actions.delete, icon: Trash2Icon, destructive: true, separated: true, onSelect: () => setToDelete(category) },
            ]}
          />
        ),
      },
    ],
    [c, fmt, locale, plural, t.shell],
  );

  return (
    <div className="flex flex-col gap-6 md:min-h-0 md:flex-1">
      <PageHeader title={c.titles.list} description={l.description} actions={<CreateButton />} />

      <Card className="overflow-hidden md:min-h-0 md:flex-1">
        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder={l.search} />}
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />
        {list.error ? (
          <ErrorState description={l.loadError} onRetry={list.reload} />
        ) : (
          <DataTable
            columns={columns}
            data={list.items}
            getRowId={(category) => category.id}
            isLoading={list.isLoading}
            hasMore={list.hasMore}
            isLoadingMore={list.isLoadingMore}
            onLoadMore={list.loadMore}
            total={list.total}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState icon={SearchXIcon} title={l.emptyFilteredTitle} description={l.emptyFilteredText} />
              ) : (
                <EmptyState icon={TagIcon} title={l.emptyTitle} description={l.emptyText} action={<CreateButton />} />
              )
            }
          />
        )}
      </Card>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        variant="destructive"
        title={c.remove.title}
        description={rich(c.remove.text, { name: <span className="font-medium text-foreground">{(toDelete ? inLocale(toDelete.name, locale) : undefined)}</span> })}
        confirmLabel={c.remove.confirm}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await categoriesApi.remove(toDelete.id);
            toast.success(c.remove.deleted, { description: inLocale(toDelete.name, locale) });
            list.reload();
          } catch (error) {
            toast.error(c.remove.failed, { description: error instanceof Error && error.message ? error.message : t.shell.toasts.tryAgain });
          }
        }}
      />
    </div>
  );
}
