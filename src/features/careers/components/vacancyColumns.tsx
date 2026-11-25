import Link from "next/link";
import { ExternalLinkIcon, InboxIcon, PencilIcon, Trash2Icon } from "lucide-react";

import type { AdminI18n } from "@/components/admin/AdminI18nProvider";
import { defaultLocale, localizePath } from "@/i18n/config";
import { inLocale } from "@/lib/localized";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { PublishStatusBadge } from "@/components/shared/PublishStatusBadge";
import type { VacancyWithCount } from "@/features/careers/data";
import type { Vacancy } from "@/features/careers/types";

export const vacancyEditHref = (vacancy: Pick<Vacancy, "slug">) => `/admin/vacancies/${encodeURIComponent(vacancy.slug)}/edit`;
export const vacancyApplicationsHref = (vacancy: Pick<Vacancy, "slug">) => `/admin/applications?vacancy=${vacancy.slug}`;

interface Options {
  onDelete: (vacancy: VacancyWithCount) => void;
  i18n: AdminI18n;
}

export function getVacancyColumns({ onDelete, i18n }: Options): DataTableColumn<VacancyWithCount>[] {
  const { locale, t, fmt, plural, formatDate } = i18n;
  const c = t.careers.vacancies.columns;
  return [
    {
      id: "title",
      header: c.position,
      sortable: true,
      mobile: "primary",
      className: "min-w-64",
      cell: (vacancy) => (
        <Link
          href={vacancyEditHref(vacancy)}
          className="grid min-w-0 rounded-md leading-tight outline-none hover:[&>span:first-child]:text-primary focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span className="truncate font-medium">{inLocale(vacancy.title, locale)}</span>
          <span className="truncate text-xs text-muted-foreground">
            {inLocale(vacancy.department, locale)} · {inLocale(vacancy.location, locale)}
          </span>
        </Link>
      ),
    },
    {
      id: "employmentType",
      header: c.type,
      className: "hidden lg:table-cell",
      cell: (vacancy) => <span className="text-muted-foreground">{t.careers.employment[vacancy.employmentType]}</span>,
    },
    {
      id: "applicationCount",
      header: c.applications,
      sortable: true,
      cell: (vacancy) => (
        <Link
          href={vacancyApplicationsHref(vacancy)}
          aria-label={fmt(plural(vacancy.applicationCount, t.careers.vacancies.applicationsFor), { title: inLocale(vacancy.title, locale) })}
          className="inline-flex items-center gap-1.5 rounded-md font-medium tabular-nums outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <InboxIcon aria-hidden className="size-3.5 text-muted-foreground" />
          {vacancy.applicationCount}
        </Link>
      ),
    },
    { id: "status", header: c.status, sortable: true, cell: (vacancy) => <PublishStatusBadge status={vacancy.status} /> },
    {
      id: "publishedAt",
      header: c.opened,
      sortable: true,
      cell: (vacancy) => <span className="text-muted-foreground">{formatDate(vacancy.publishedAt)}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">{c.actions}</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (vacancy) => (
        <RowActions
          label={fmt(t.shell.actions.actionsFor, { name: inLocale(vacancy.title, locale) })}
          actions={[
            { label: t.shell.actions.edit, icon: PencilIcon, href: vacancyEditHref(vacancy) },
            { label: t.careers.vacancies.viewApplications, icon: InboxIcon, href: vacancyApplicationsHref(vacancy) },
            {
              label: t.shell.publishing.viewOnSite,
              icon: ExternalLinkIcon,
              href: localizePath(defaultLocale, `/careers/${vacancy.slug}`),
              disabled: vacancy.status !== "published",
            },
            { label: t.shell.actions.delete, icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(vacancy) },
          ]}
        />
      ),
    },
  ];
}
