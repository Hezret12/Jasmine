"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { NewspaperIcon, PlusIcon, SearchXIcon } from "lucide-react";

import { publishStatusOptions, type PublishStatus } from "@/lib/publish-status";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { useTableState } from "@/hooks/use-table-state";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { ErrorState } from "@/components/shared/ErrorState";
import { SearchInput } from "@/components/shared/SearchInput";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DeleteNewsDialog } from "@/features/news/components/DeleteNewsDialog";
import { getNewsColumns } from "@/features/news/components/newsColumns";
import { useNewsList } from "@/features/news/hooks";
import type { NewsArticle, NewsFilters } from "@/features/news/types";

const INITIAL_FILTERS: NewsFilters = { status: "all" };
const CREATE_HREF = "/admin/news/create";

function CreateButton() {
  const { t } = useAdminI18n();
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        {t.news.list.add}
      </Link>
    </Button>
  );
}

export function NewsListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS, initialSort: { id: "publishedAt", direction: "desc" } });
  const list = useNewsList(table.query);
  const [toDelete, setToDelete] = useState<NewsArticle | null>(null);
  const i18n = useAdminI18n();
  const { t } = i18n;
  const l = t.news.list;
  const columns = useMemo(() => getNewsColumns({ onDelete: setToDelete, i18n }), [i18n]);

  return (
    <div className="flex flex-col gap-6 md:min-h-0 md:flex-1">
      <PageHeader
        title={t.news.titles.list}
        description={l.description}
        actions={<CreateButton />}
      />

      <Card className="overflow-hidden md:min-h-0 md:flex-1">
        {/* Status quick filter */}
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as PublishStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">{l.allTab}</TabsTrigger>
              {publishStatusOptions(t.shell.status).map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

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
            getRowId={(article) => article.slug}
            isLoading={list.isLoading}
            hasMore={list.hasMore}
            isLoadingMore={list.isLoadingMore}
            onLoadMore={list.loadMore}
            total={list.total}
            loadingRows={5}
            sort={table.sort}
            onSortChange={table.setSort}
            emptyState={
              table.hasActiveFilters ? (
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
                <EmptyState
                  icon={NewspaperIcon}
                  title={l.emptyTitle}
                  description={l.emptyText}
                  action={<CreateButton />}
                />
              )
            }
          />
        )}

      </Card>

      <DeleteNewsDialog article={toDelete} onOpenChange={(open) => !open && setToDelete(null)} onDeleted={list.reload} />
    </div>
  );
}
