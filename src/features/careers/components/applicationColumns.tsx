import { EyeIcon, PaperclipIcon, Trash2Icon } from "lucide-react";

import type { AdminI18n } from "@/components/admin/AdminI18nProvider";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { ApplicationStatusBadge } from "@/features/careers/components/ApplicationStatusBadge";
import type { VacancyApplication } from "@/features/careers/types";

interface Options {
  onOpen: (application: VacancyApplication) => void;
  onDelete: (application: VacancyApplication) => void;
  i18n: AdminI18n;
}

export function getApplicationColumns({ onOpen, onDelete, i18n }: Options): DataTableColumn<VacancyApplication>[] {
  const { t, fmt, formatDate } = i18n;
  const c = t.careers.applications.columns;
  return [
    {
      id: "name",
      header: c.candidate,
      sortable: true,
      mobile: "primary",
      className: "min-w-56",
      cell: (application) => (
        <div className="grid min-w-0 leading-tight">
          <span className="truncate font-medium">{application.name}</span>
          <span className="truncate text-xs text-muted-foreground">{application.email || application.phone}</span>
        </div>
      ),
    },
    {
      id: "vacancy",
      header: c.vacancy,
      className: "min-w-48",
      cell: (application) =>
        application.vacancyTitle ? (
          <span className="line-clamp-1">{application.vacancyTitle}</span>
        ) : (
          <span className="text-muted-foreground italic">{t.careers.general}</span>
        ),
    },
    {
      id: "cv",
      header: c.cv,
      className: "hidden lg:table-cell",
      cell: (application) =>
        application.cv ? (
          <span className="inline-flex max-w-44 items-center gap-1.5 text-muted-foreground">
            <PaperclipIcon aria-hidden className="size-3.5 shrink-0" />
            <span className="truncate">{application.cv.name}</span>
          </span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
    {
      id: "createdAt",
      header: c.received,
      sortable: true,
      cell: (application) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(application.createdAt, "dateTime")}</span>,
    },
    { id: "status", header: c.status, sortable: true, cell: (application) => <ApplicationStatusBadge status={application.status} /> },
    {
      id: "actions",
      header: <span className="sr-only">{c.actions}</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (application) => (
        <RowActions
          label={fmt(t.shell.actions.actionsFor, { name: application.name })}
          actions={[
            { label: t.careers.applications.view, icon: EyeIcon, onSelect: () => onOpen(application) },
            { label: t.shell.actions.delete, icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(application) },
          ]}
        />
      ),
    },
  ];
}
