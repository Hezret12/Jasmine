import Link from "next/link";
import { ExternalLinkIcon, FileTextIcon, PencilIcon, Trash2Icon } from "lucide-react";

import { formatDate } from "@/lib/format";
import type { DataTableColumn } from "@/components/admin/DataTable";
import { RowActions } from "@/components/admin/RowActions";
import { PublishStatusBadge } from "@/components/shared/PublishStatusBadge";
import { CertificateThumb } from "@/features/certificates/components/CertificateThumb";
import { CertificateValidityBadge } from "@/features/certificates/components/CertificateValidityBadge";
import type { Certificate } from "@/features/certificates/types";

export const certificateEditHref = (certificate: Pick<Certificate, "id">) => `/admin/certificates/${certificate.id}/edit`;

interface Options {
  onDelete: (certificate: Certificate) => void;
}

export function getCertificateColumns({ onDelete }: Options): DataTableColumn<Certificate>[] {
  return [
    {
      id: "code",
      header: "Certificate",
      sortable: true,
      mobile: "primary",
      className: "min-w-72",
      cell: (certificate) => (
        <Link
          href={certificateEditHref(certificate)}
          className="flex min-w-0 items-center gap-3 rounded-md outline-none hover:[&_.title]:text-primary focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <CertificateThumb file={certificate.file} sizes="40px" className="w-10 shrink-0 shadow-sm" />
          <span className="grid min-w-0 leading-tight">
            <span className="title truncate font-medium">{certificate.code}</span>
            <span className="truncate text-xs text-muted-foreground">{certificate.name.ru}</span>
          </span>
        </Link>
      ),
    },
    {
      id: "number",
      header: "Number",
      className: "hidden md:table-cell",
      cell: (certificate) => (
        <span className="grid leading-tight">
          <span className="font-mono text-xs">{certificate.number}</span>
          <span className="truncate text-xs text-muted-foreground">{certificate.issuer}</span>
        </span>
      ),
    },
    {
      id: "expiresAt",
      header: "Valid until",
      sortable: true,
      cell: (certificate) => (
        <span className="flex flex-wrap items-center gap-2">
          <span className="text-muted-foreground">{certificate.expiresAt ? formatDate(certificate.expiresAt) : "—"}</span>
          <CertificateValidityBadge certificate={certificate} />
        </span>
      ),
    },
    { id: "status", header: "Status", sortable: true, cell: (certificate) => <PublishStatusBadge status={certificate.status} /> },
    {
      id: "file",
      header: "File",
      className: "hidden xl:table-cell",
      cell: (certificate) => (
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <FileTextIcon aria-hidden className="size-3.5" />
          {certificate.file.kind === "pdf" ? "PDF" : "Image"}
        </span>
      ),
    },
    {
      id: "actions",
      header: <span className="sr-only">Actions</span>,
      mobile: "actions",
      className: "w-12 text-right",
      cell: (certificate) => (
        <RowActions
          label={`Actions for ${certificate.code} ${certificate.number}`}
          actions={[
            { label: "Edit", icon: PencilIcon, href: certificateEditHref(certificate) },
            { label: "Open document", icon: ExternalLinkIcon, onSelect: () => window.open(certificate.file.url, "_blank", "noopener") },
            { label: "Delete", icon: Trash2Icon, destructive: true, separated: true, onSelect: () => onDelete(certificate) },
          ]}
        />
      ),
    },
  ];
}
