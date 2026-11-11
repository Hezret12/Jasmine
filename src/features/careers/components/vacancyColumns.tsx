import Link from "next/link";
import { ExternalLinkIcon, InboxIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { formatDate } from "@/lib/format";
import { defaultLocale, localizePath } from "@/i18n/config";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { PublishStatusBadge } from "@/components/shared/PublishStatusBadge";
import type { VacancyWithCount } from "@/features/careers/api";
import { EMPLOYMENT_TYPE_OPTIONS } from "@/features/careers/constants";
import type { Vacancy } from "@/features/careers/types";

export const vacancyEditHref = (vacancy: Pick<Vacancy, "slug">) => `/admin/vacancies/${vacancy.slug}/edit`;
export const vacancyApplicationsHref = (vacancy: Pick<Vacancy, "slug">) => `/admin/applications?vacancy=${vacancy.slug}`;

const employmentLabel = (value: Vacancy["employmentType"]) => EMPLOYMENT_TYPE_OPTIONS.find((option) => option.value === value)?.label ?? value;

interface Options {
  onDelete: (vacancy: VacancyWithCount) => void;
}

export function getVacancyColumns({ onDelete }: Options): DataTableColumn<VacancyWithCount>[] {
  return [
    {
      id: "title",
      header: "Position",
      sortable: true,
      mobile: "primary",
      className: "min-w-64",
      cell: (vacancy) => (
        <Link
          href={vacancyEditHref(vacancy)}
          className="grid min-w-0 rounded-md leading-tight outline-none hover:[&>span:first-child]:text-primary focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <span className="truncate font-medium">{vacancy.title.ru}</span>
          <span className="truncate text-xs text-muted-foreground">
            {vacancy.department.ru} · {vacancy.location.ru}
          </span>
        </Link>
      ),
    },
    {
      id: "employmentType",
      header: "Type",
      className: "hidden lg:table-cell",
      cell: (vacancy) => <span className="text-muted-foreground">{employmentLabel(vacancy.employmentType)}</span>,
    },
    {
      id: "applicationCount",
      header: "Applications",
      sortable: true,
      cell: (vacancy) => (
        <Link
          href={vacancyApplicationsHref(vacancy)}
          aria-label={`${vacancy.applicationCount} ${vacancy.applicationCount === 1 ? "application" : "applications"} for ${vacancy.title.ru}`}
          className="inline-flex items-center gap-1.5 rounded-md font-medium tabular-nums outline-none hover:text-primary focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <InboxIcon aria-hidden className="size-3.5 text-muted-foreground" />
          {vacancy.applicationCount}
        </Link>
      ),
    },
    { id: "status", header: "Status", sortable: true, cell: (vacancy) => <PublishStatusBadge status={vacancy.status} /> },
    {
      id: "publishedAt",
      header: "Opened",
      sortable: true,
      cell: (vacancy) => <span className="text-muted-foreground">{formatDate(vacancy.publishedAt)}</span>,
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (vacancy) => (
        <RowActions
          label={`Actions for ${vacancy.title.ru}`}
          actions={[
            { label: "Edit", icon: PencilIcon, href: vacancyEditHref(vacancy) },
            { label: "Applications", icon: InboxIcon, href: vacancyApplicationsHref(vacancy) },
            {
              label: "View on site",
              icon: ExternalLinkIcon,
              href: localizePath(defaultLocale, `/careers/${vacancy.slug}`),
              disabled: vacancy.status !== "published",
            },
            { label: "Delete", icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(vacancy) },
          ]}
        />
      ),
    },
  ];
}
