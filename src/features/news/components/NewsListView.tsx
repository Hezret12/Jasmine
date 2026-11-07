"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { NewspaperIcon, PlusIcon, SearchXIcon } from "lucide-react";

import { PUBLISH_STATUS_OPTIONS, type PublishStatus } from "@/lib/publish-status";
import { useTableState } from "@/hooks/use-table-state";
import { DataTable } from "@/components/admin/DataTable";
import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { TableToolbar } from "@/components/admin/TableToolbar";
import { DataPagination } from "@/components/shared/DataPagination";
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
  return (
    <Button asChild>
      <Link href={CREATE_HREF}>
        <PlusIcon />
        New article
      </Link>
    </Button>
  );
}

export function NewsListView() {
  const table = useTableState({ initialFilters: INITIAL_FILTERS, initialSort: { id: "publishedAt", direction: "desc" } });
  const { data, isLoading, error, refetch } = useNewsList(table.params);
  const [toDelete, setToDelete] = useState<NewsArticle | null>(null);
  const columns = useMemo(() => getNewsColumns({ onDelete: setToDelete }), []);

  return (
    <div className="grid gap-6">
      <PageHeader
        title="News"
        description="Write and publish the articles shown in the News section of the site, in Russian, Turkmen and English."
        actions={<CreateButton />}
      />

      <Card className="overflow-hidden">
        {/* Status quick filter */}
        <div className="overflow-x-auto border-b px-4 pt-3">
          <Tabs value={table.filters.status} onValueChange={(value) => table.setFilter("status", value as PublishStatus | "all")}>
            <TabsList variant="underline" className="border-b-0">
              <TabsTrigger value="all">All articles</TabsTrigger>
              {PUBLISH_STATUS_OPTIONS.map((option) => (
                <TabsTrigger key={option.value} value={option.value}>
                  {option.label}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        <TableToolbar
          search={<SearchInput value={table.search} onChange={table.setSearch} placeholder="Search title or URL…" />}
          hasActiveFilters={table.hasActiveFilters}
          onReset={table.resetFilters}
        />

        {error ? (
          <ErrorState description="We couldn't load the articles. Please try again." onRetry={refetch} />
        ) : (
          <DataTable
            columns={columns}
            data={data?.items}
            getRowId={(article) => article.slug}
            isLoading={isLoading}
            loadingRows={5}
            sort={table.sort}
            onSortChange={table.setSort}
            emptyState={
              table.hasActiveFilters ? (
                <EmptyState
                  icon={SearchXIcon}
                  title="No articles found"
                  description="No articles match this search or status. Try adjusting or clearing the filters."
                  action={
                    <Button variant="outline" onClick={table.resetFilters}>
                      Clear filters
                    </Button>
                  }
                />
              ) : (
                <EmptyState
                  icon={NewspaperIcon}
                  title="No news yet"
                  description="Publish your first article to fill the News section of the site."
                  action={<CreateButton />}
                />
              )
            }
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

      <DeleteNewsDialog article={toDelete} onOpenChange={(open) => !open && setToDelete(null)} onDeleted={refetch} />
    </div>
  );
}
