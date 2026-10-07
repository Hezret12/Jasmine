import Image from "next/image";
import Link from "next/link";
import { ExternalLinkIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { formatDate } from "@/lib/format";
import { defaultLocale, localizePath } from "@/i18n/config";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { NEWS_STATUS_CONFIG } from "@/features/news/constants";
import type { NewsArticle, NewsStatus } from "@/features/news/types";

export function NewsStatusBadge({ status }: { status: NewsStatus }) {
  return <StatusBadge status={status} config={NEWS_STATUS_CONFIG} />;
}

export const newsEditHref = (article: Pick<NewsArticle, "slug">) => `/admin/news/${article.slug}/edit`;

/** Cover thumbnail with the title in both languages. */
export function NewsIdentity({ article }: { article: Pick<NewsArticle, "image" | "title"> }) {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="relative block h-11 w-16 shrink-0 overflow-hidden rounded-lg border bg-muted">
        <Image src={article.image} alt="" fill sizes="64px" className="object-cover" />
      </span>
      <div className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{article.title.ru}</span>
        <span className="truncate text-xs text-muted-foreground">{article.title.tk}</span>
      </div>
    </div>
  );
}

interface Options {
  onDelete: (article: NewsArticle) => void;
}

export function getNewsColumns({ onDelete }: Options): DataTableColumn<NewsArticle>[] {
  return [
    {
      id: "title",
      header: "Article",
      sortable: true,
      mobile: "primary",
      className: "min-w-72",
      cell: (article) => (
        <Link
          href={newsEditHref(article)}
          className="block rounded-md outline-none hover:[&_span.font-medium]:text-primary focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <NewsIdentity article={article} />
        </Link>
      ),
    },
    { id: "status", header: "Status", sortable: true, cell: (article) => <NewsStatusBadge status={article.status} /> },
    {
      id: "publishedAt",
      header: "Date",
      sortable: true,
      cell: (article) => <span className="text-muted-foreground">{formatDate(article.publishedAt)}</span>,
    },
    {
      id: "slug",
      header: "URL",
      className: "hidden xl:table-cell",
      cell: (article) => <span className="font-mono text-xs text-muted-foreground">/news/{article.slug}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (article) => (
        <RowActions
          label={`Actions for ${article.title.ru}`}
          actions={[
            { label: "Edit", icon: PencilIcon, href: newsEditHref(article) },
            {
              label: "View on site",
              icon: ExternalLinkIcon,
              href: localizePath(defaultLocale, `/news/${article.slug}`),
              disabled: article.status !== "published",
            },
            { label: "Delete", icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(article) },
          ]}
        />
      ),
    },
  ];
}
