"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { DownloadIcon, PlusIcon, SearchXIcon, UsersIcon } from "lucide-react";

import { useTableState } from "@/hooks/use-table-state";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { DataPagination } from "@/components/shared/DataPagination";
import { ErrorState } from "@/components/shared/ErrorState";
import { FilterSelect } from "@/components/shared/FilterSelect";
import { SearchInput } from "@/components/shared/SearchInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { USER_ROLE_OPTIONS, USER_STATUS_OPTIONS } from "@/features/users/constants";
import { DeleteUserDialog } from "@/features/users/components/DeleteUserDialog";
import { getUserColumns } from "@/features/users/components/userColumns";
import { useUsers } from "@/features/users/hooks";
import type { User, UserFilters } from "@/features/users/types";

const INITIAL_FILTERS: UserFilters = { role: "all", status: "all" };

export function UsersListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS, initialSort: { id: "createdAt", direction: "desc" } });
  const { data, isLoading, error, refetch } = useUsers(table.params);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);

  const columns = useMemo(() => getUserColumns({ onDelete: setUserToDelete }), []);

  const emptyState = table.hasActiveFilters ? (
    <EmptyState
      icon={SearchXIcon}
      title="No users match your filters"
      description="Try a different search term or clear the filters."
      action={
        <Button variant="outline" onClick={table.resetFilters}>
          Clear filters
        </Button>
      }
    />
  ) : (
    <EmptyState
      icon={UsersIcon}
      title="No users yet"
      description="Invite your team or add customers to get started."
      action={
        <Button asChild>
          <Link href="/admin/users/create">
            <PlusIcon />
            Add user
          </Link>
        </Button>
      }
    />
  );

  return (
    <div className="grid gap-6">
      <PageHeader
        title="Users"
        description="Manage team members and customer accounts, their roles and access."
        actions={
          <>
            <Button variant="outline" onClick={() => toast.success("Export started", { description: "We'll email you the CSV shortly." })}>
              <DownloadIcon />
              Export
            </Button>
            <Button asChild>
              <Link href="/admin/users/create">
                <PlusIcon />
                Add user
              </Link>
            </Button>
          </>
        }
      />

      <Card className="overflow-hidden">
        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder="Search name, email or phone…" />}
          filters={
            <>
              <FilterSelect
                label="Role"
                allLabel="All roles"
                value={table.filters.role}
                onChange={(value) => table.setFilter("role", value)}
                options={USER_ROLE_OPTIONS}
              />
              <FilterSelect
                label="Status"
                allLabel="All statuses"
                value={table.filters.status}
                onChange={(value) => table.setFilter("status", value)}
                options={USER_STATUS_OPTIONS}
              />
            </>
          }
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {error ? (
          <ErrorState description="We couldn't load users. Check your connection and try again." onRetry={refetch} />
        ) : (
          <DataTable
            columns={columns}
            data={data?.items}
            getRowId={(user) => user.id}
            isLoading={isLoading}
            loadingRows={table.pageSize}
            sort={table.sort}
            onSortChange={table.setSort}
            emptyState={emptyState}
          />
        )}

        {data && data.total > 0 && (
          <div className="border-t px-4 py-3">
            <DataPagination
              page={data.page}
              pageSize={table.pageSize}
              total={data.total}
              onPageChange={table.setPage}
              onPageSizeChange={table.setPageSize}
            />
          </div>
        )}
      </Card>

      <DeleteUserDialog
        user={userToDelete}
        onOpenChange={(open) => !open && setUserToDelete(null)}
        onDeleted={refetch}
      />
    </div>
  );
}
