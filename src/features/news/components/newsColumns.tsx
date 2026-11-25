import Image from "next/image";
import Link from "next/link";
import { ExternalLinkIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { defaultLocale, localizePath } from "@/i18n/config";
import { inLocale } from "@/lib/localized";
import { useAdminI18n, type AdminI18n } from "@/components/admin/AdminI18nProvider";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { PublishStatusBadge } from "@/components/shared/PublishStatusBadge";
import type { NewsArticle } from "@/features/news/types";

export const newsEditHref = (article: Pick<NewsArticle, "slug">) => `/admin/news/${encodeURIComponent(article.slug)}/edit`;

/** Cover thumbnail with the title in the admin's language, and the Russian one under it. */
export function NewsIdentity({ article }: { article: Pick<NewsArticle, "images" | "title"> }) {
  const { locale, t } = useAdminI18n();
  const secondary = locale === "ru" ? article.title.tk : inLocale(article.title, "ru");
  return (
    <div className="flex min-w-0 items-center gap-3">
      <span className="relative block h-11 w-16 shrink-0 overflow-hidden rounded-lg border bg-muted">
        <Image src={article.images[0]} alt="" fill sizes="64px" className="object-cover" />
        {article.images.length > 1 && (
          <span className="absolute right-0.5 bottom-0.5 rounded-md bg-background/90 px-1 text-[10px] leading-4 font-semibold tabular-nums">
            {article.images.length}
            <span className="sr-only"> {t.news.columns.photos}</span>
          </span>
        )}
      </span>
      <div className="grid min-w-0 leading-tight">
        <span className="truncate font-medium">{inLocale(article.title, locale)}</span>
        <span className="truncate text-xs text-muted-foreground">{secondary}</span>
      </div>
    </div>
  );
}

interface Options {
  onDelete: (article: NewsArticle) => void;
  i18n: AdminI18n;
}

export function getNewsColumns({ onDelete, i18n }: Options): DataTableColumn<NewsArticle>[] {
  const { locale, t, fmt, formatDate } = i18n;
  const c = t.news.columns;
  return [
    {
      id: "title",
      header: c.article,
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
    { id: "status", header: c.status, sortable: true, cell: (article) => <PublishStatusBadge status={article.status} /> },
    {
      id: "publishedAt",
      header: c.date,
      sortable: true,
      cell: (article) => <span className="text-muted-foreground">{formatDate(article.publishedAt)}</span>,
    },
    {
      id: "slug",
      header: c.url,
      className: "hidden xl:table-cell",
      cell: (article) => <span className="font-mono text-xs text-muted-foreground">/news/{article.slug}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">{c.actions}</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (article) => (
        <RowActions
          label={fmt(t.shell.actions.actionsFor, { name: inLocale(article.title, locale) })}
          actions={[
            { label: t.shell.actions.edit, icon: PencilIcon, href: newsEditHref(article) },
            {
              label: t.shell.publishing.viewOnSite,
              icon: ExternalLinkIcon,
              href: localizePath(defaultLocale, `/news/${article.slug}`),
              disabled: article.status !== "published",
            },
            { label: t.shell.actions.delete, icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(article) },
          ]}
        />
      ),
    },
  ];
}
