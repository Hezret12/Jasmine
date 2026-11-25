"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import { EyeIcon, MessageSquareIcon, SearchXIcon, Trash2Icon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useTableState } from "@/hooks/use-table-state";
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { messagesApi } from "@/features/messages/api";
import { MessageSheet } from "@/features/messages/components/MessageSheet";
import { MessageStatusBadge } from "@/features/messages/components/MessageStatusBadge";
import { useMessageList } from "@/features/messages/hooks";
import { MESSAGE_STATUSES, type ContactMessage, type MessageFilters, type MessageStatus } from "@/features/messages/types";

/**
 * Inbox of the site's contact form, newest first. Opening a new message marks it
 * as read, so the "New" tab always shows what nobody has looked at yet.
 */
export function MessagesListView() {
  const table = useTableState<MessageFilters>({ initialFilters: { status: "all" }, initialSort: { id: "createdAt", direction: "desc" } });
  const list = useMessageList(table.query);
  const [open, setOpen] = useState<ContactMessage | null>(null);
  const [toDelete, setToDelete] = useState<ContactMessage | null>(null);
  const { t, fmt, rich, formatDate } = useAdminI18n();
  const m = t.messages;

  const openMessage = async (message: ContactMessage) => {
    setOpen(message);
    if (message.status !== "new") return;
    try {
      setOpen(await messagesApi.setStatus(message.id, "read"));
      list.reload();
    } catch {
      // Still readable; the status just stays "new".
    }
  };

  const columns = useMemo<DataTableColumn<ContactMessage>[]>(
    () => [
      {
        id: "name",
        header: m.columns.sender,
        sortable: true,
        mobile: "primary",
        className: "min-w-52",
        cell: (message) => (
          <div className="grid min-w-0 leading-tight">
            <span className={cn("truncate", message.status === "new" ? "font-semibold" : "font-medium")}>{message.name}</span>
            <span className="truncate text-xs text-muted-foreground">{message.email}</span>
          </div>
        ),
      },
      {
        id: "message",
        header: m.columns.message,
        className: "hidden min-w-64 md:table-cell",
        mobile: "hidden",
        cell: (message) => <span className="line-clamp-1 text-muted-foreground">{message.message}</span>,
      },
      {
        id: "createdAt",
        header: m.columns.received,
        sortable: true,
        cell: (message) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(message.createdAt, "dateTime")}</span>,
      },
      { id: "status", header: m.columns.status, sortable: true, cell: (message) => <MessageStatusBadge status={message.status} /> },
      {
        id: "actions",
        header: <span className="sr-only">{m.columns.actions}</span>,
        mobile: "actions",
        className: "w-12 text-right",
        cell: (message) => (
          <RowActions
            label={fmt(t.shell.actions.actionsFor, { name: message.name })}
            actions={[
              { label: m.view, icon: EyeIcon, onSelect: () => void openMessage(message) },
              { label: t.shell.actions.delete, icon: Trash2Icon, destructive: true, separated: true, onSelect: () => setToDelete(message) },
            ]}
          />
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [m, fmt, formatDate, t.shell],
  );

  return (
    <div className="flex flex-col gap-6 md:min-h-0 md:flex-1">
      <PageHeader title={m.title} description={m.description} />

      <Card className="overflow-hidden md:min-h-0 md:flex-1">
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as MessageStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">{m.allTab}</TabsTrigger>
              {MESSAGE_STATUSES.map((status) => (
                <TabsTrigger key={status} value={status}>
                  {m.statuses[status]}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder={m.search} />}
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {list.error ? (
          <ErrorState description={m.loadError} onRetry={list.reload} />
        ) : (
          <DataTable
            columns={columns}
            data={list.items}
            getRowId={(message) => message.id}
            isLoading={list.isLoading}
            hasMore={list.hasMore}
            isLoadingMore={list.isLoadingMore}
            onLoadMore={list.loadMore}
            total={list.total}
            loadingRows={5}
            sort={table.sort}
            onSortChange={table.setSort}
            onRowClick={(message) => void openMessage(message)}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState
                  icon={SearchXIcon}
                  title={m.emptyFilteredTitle}
                  description={m.emptyFilteredText}
                  action={
                    <Button variant="outline" onClick={table.resetFilters}>
                      {t.shell.actions.clearFilters}
                    </Button>
                  }
                />
              ) : (
                <EmptyState icon={MessageSquareIcon} title={m.emptyTitle} description={m.emptyText} />
              )
            }
          />
        )}
      </Card>

      <MessageSheet
        message={open}
        onOpenChange={(next) => !next && setOpen(null)}
        onChanged={(updated) => {
          setOpen(updated);
          list.reload();
        }}
        onDelete={setToDelete}
      />

      <ConfirmDialog
        open={!!toDelete}
        onOpenChange={(next) => !next && setToDelete(null)}
        variant="destructive"
        title={m.remove.title}
        description={rich(m.remove.text, { name: <span className="font-medium text-foreground">{toDelete?.name}</span> })}
        confirmLabel={m.remove.confirm}
        onConfirm={async () => {
          if (!toDelete) return;
          try {
            await messagesApi.remove(toDelete.id);
            toast.success(m.remove.deleted, { description: toDelete.name });
            if (open?.id === toDelete.id) setOpen(null);
            list.reload();
          } catch {
            toast.error(m.remove.failed, { description: t.shell.toasts.tryAgain });
          }
        }}
      />
    </div>
  );
}
