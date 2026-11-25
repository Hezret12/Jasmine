"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { MapPinIcon, PencilIcon, PlusIcon, SearchXIcon, Trash2Icon } from "lucide-react";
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
import { PublishStatusBadge } from "@/components/shared/PublishStatusBadge";
import { SearchInput } from "@/components/shared/SearchInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { distributorsApi } from "@/features/distributors/api";
import { useDistributorList } from "@/features/distributors/hooks";
import type { AdminDistributor } from "@/features/distributors/types";

const CREATE_HREF = "/admin/distributors/create";
const editHref = (item: Pick<AdminDistributor, "id">) => `/admin/distributors/${item.id}/edit`;

function CreateButton() {
  const { t } = useAdminI18n();
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        {t.distributors.list.add}
      </Link>
    </Button>
  );
}

export function DistributorsListView() {
  const { locale, t, fmt, rich } = useAdminI18n();
  const d = t.distributors;
  const l = d.list;
  const table = useTableState({ initialFilters: {} as Record<string, never> });
  const list = useDistributorList(table.query);
  const [toDelete, setToDelete] = useState<AdminDistributor | null>(null);

  const columns = useMemo<DataTableColumn<AdminDistributor>[]>(
    () => [
      {
        id: "name",
        header: d.columns.name,
        mobile: "primary",
        className: "min-w-56",
        cell: (item) => (
          <Link href={editHref(item)} className="grid rounded-md leading-tight outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/40">
            <span className="font-medium">{item.name}</span>
            <span className="text-xs text-muted-foreground">{inLocale(item.address, locale)}</span>
          </Link>
        ),
      },
      {
        id: "location",
        header: d.columns.location,
        className: "hidden md:table-cell",
        mobile: "hidden",
        cell: (item) => (
          <span className="grid leading-tight">
            <span>{inLocale(item.city, locale)}</span>
            <span className="text-xs text-muted-foreground">{inLocale(item.region, locale)}</span>
          </span>
        ),
      },
      {
        id: "phone",
        header: d.columns.phone,
        className: "hidden lg:table-cell",
        mobile: "hidden",
        cell: (item) => <span className="whitespace-nowrap tabular-nums">{item.phone}</span>,
      },
      { id: "status", header: d.columns.status, cell: (item) => <PublishStatusBadge status={item.status} /> },
      {
        id: "order",
        header: d.columns.order,
        className: "hidden sm:table-cell",
        mobile: "hidden",
        cell: (item) => <span className="text-muted-foreground tabular-nums">{item.sortOrder}</span>,
      },
      {
        id: "actions",
        header: <span className="sr-only">{d.columns.actions}</span>,
        mobile: "actions",
        className: "w-12 text-right",
        cell: (item) => (
          <RowActions
            label={fmt(t.shell.actions.actionsFor, { name: item.name })}
            actions={[
              { label: t.shell.actions.edit, icon: PencilIcon, href: editHref(item) },
              { label: t.shell.actions.delete, icon: Trash2Icon, destructive: true, separated: true, onSelect: () => setToDelete(item) },
            ]}
          />
        ),
      },
    ],
    [d, fmt, locale, t.shell],
  );

  return (
    <div className="flex flex-col gap-6 md:min-h-0 md:flex-1">
      <PageHeader title={d.titles.list} description={l.description} actions={<CreateButton />} />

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
            getRowId={(item) => item.id}
            isLoading={list.isLoading}
            hasMore={list.hasMore}
            isLoadingMore={list.isLoadingMore}
            onLoadMore={list.loadMore}
            total={list.total}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState icon={SearchXIcon} title={l.emptyFilteredTitle} description={l.emptyFilteredText} />
              ) : (
                <EmptyState icon={MapPinIcon} title={l.emptyTitle} description={l.emptyText} action={<CreateButton />} />
              )
            }
          />
        )}
      </Card>

      <ConfirmDialog
        open={toDelete !== null}
        onOpenChange={(open) => !open && setToDelete(null)}
        variant="destructive"
        title={d.remove.title}
        description={rich(d.remove.text, { name: <span className="font-medium text-foreground">{toDelete?.name}</span> })}
        confirmLabel={d.remove.confirm}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await distributorsApi.remove(toDelete.id);
            toast.success(d.remove.deleted, { description: toDelete.name });
            list.reload();
          } catch (error) {
            toast.error(d.remove.failed, { description: error instanceof Error && error.message ? error.message : t.shell.toasts.tryAgain });
          }
        }}
      />
    </div>
  );
}
