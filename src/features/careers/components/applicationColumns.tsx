import { EyeIcon, PaperclipIcon, Trash2Icon } from "lucide-react";

import { formatDate } from "@/lib/format";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { ApplicationStatusBadge } from "@/features/careers/components/ApplicationStatusBadge";
import type { VacancyApplication } from "@/features/careers/types";

/** Shown in place of a vacancy title for general applications. */
export const GENERAL_APPLICATION_LABEL = "General application";

interface Options {
  onOpen: (application: VacancyApplication) => void;
  onDelete: (application: VacancyApplication) => void;
}

export function getApplicationColumns({ onOpen, onDelete }: Options): DataTableColumn<VacancyApplication>[] {
  return [
    {
      id: "name",
      header: "Candidate",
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
      header: "Vacancy",
      className: "min-w-48",
      cell: (application) =>
        application.vacancyTitle ? (
          <span className="line-clamp-1">{application.vacancyTitle}</span>
        ) : (
          <span className="text-muted-foreground italic">{GENERAL_APPLICATION_LABEL}</span>
        ),
    },
    {
      id: "cv",
      header: "CV",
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
      header: "Received",
      sortable: true,
      cell: (application) => <span className="whitespace-nowrap text-muted-foreground">{formatDate(application.createdAt, "dateTime")}</span>,
    },
    { id: "status", header: "Status", sortable: true, cell: (application) => <ApplicationStatusBadge status={application.status} /> },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (application) => (
        <RowActions
          label={`Actions for ${application.name}`}
          actions={[
            { label: "View", icon: EyeIcon, onSelect: () => onOpen(application) },
            { label: "Delete", icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(application) },
          ]}
        />
      ),
    },
  ];
}
