"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PlusIcon, SearchXIcon, UsersIcon } from "lucide-react";

import { useTableState } from "@/hooks/use-table-state";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { SearchInput } from "@/components/shared/SearchInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { roleOptions, statusOptions } from "@/features/users/constants";
import { DeleteUserDialog } from "@/features/users/components/DeleteUserDialog";
import { getUserColumns } from "@/features/users/components/userColumns";
import { useUsers } from "@/features/users/hooks";
import type { User, UserFilters } from "@/features/users/types";

const INITIAL_FILTERS: UserFilters = { role: "all", status: "all" };

export function UsersListView() {
  const i18n = useAdminI18n();
  const { t } = i18n;
  const l = t.users.list;
  const table = useTableState({ initialFilters: INITIAL_FILTERS, initialSort: { id: "createdAt", direction: "desc" } });
  const list = useUsers(table.query);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const columns = useMemo(() => getUserColumns({ onDelete: setUserToDelete, i18n }), [i18n]);

  const addButton = (
    <Button asChild>
      <Link href="/admin/users/create">
        <PlusIcon />
        {l.add}
      </Link>
    </Button>
  );

  const emptyState = table.hasActiveFilters ? (
    <EmptyState
      icon={SearchXIcon}
      title={l.emptyFilteredTitle}
      description={l.emptyFilteredText}
      action={
        <Button variant="outline" onClick={table.resetFilters}>
          {t.shell.actions.clearFilters}
        </Button>
      }
    />
  ) : (
    <EmptyState icon={UsersIcon} title={l.emptyTitle} description={l.emptyText} action={addButton} />
  );

  return (
    <div className="flex flex-col gap-6 md:min-h-0 md:flex-1">
      <PageHeader title={t.users.titles.list} description={l.description} actions={addButton} />

      <Card className="overflow-hidden md:min-h-0 md:flex-1">
        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder={l.search} />}
          filters={
            <>
              <FilterSelect
                label={l.roleFilter}
                allLabel={l.allRoles}
                value={table.filters.role}
                onChange={(value) => table.setFilter("role", value)}
                options={roleOptions(t.users)}
              />
              <FilterSelect
                label={l.statusFilter}
                allLabel={l.allStatuses}
                value={table.filters.status}
                onChange={(value) => table.setFilter("status", value)}
                options={statusOptions(t.users)}
              />
            </>
          }
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {list.error ? (
          <ErrorState description={l.loadError} onRetry={list.reload} />
        ) : (
          <DataTable
            columns={columns}
            data={list.items}
            getRowId={(user) => user.id}
            isLoading={list.isLoading}
            hasMore={list.hasMore}
            isLoadingMore={list.isLoadingMore}
            onLoadMore={list.loadMore}
            total={list.total}
            loadingRows={8}
            sort={table.sort}
            onSortChange={table.setSort}
            emptyState={emptyState}
          />
        )}
      </Card>

      <DeleteUserDialog user={userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)} onDeleted={list.reload} />
    </div>
  );
}
