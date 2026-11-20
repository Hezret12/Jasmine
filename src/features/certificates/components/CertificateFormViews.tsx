"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileXIcon } from "lucide-react";

import { EmptyState } from "@/components/admin/EmptyState";
import { PageHeader } from "@/components/admin/PageHeader";
import { ErrorState } from "@/components/shared/ErrorState";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CertificateNotFoundError, certificatesApi } from "@/features/certificates/api";
import { CertificateForm } from "@/features/certificates/components/CertificateForm";
import { useCertificate } from "@/features/certificates/hooks";
import type { CertificateFormValues } from "@/features/certificates/schemas";
import { isCertificatePublic } from "@/features/certificates/utils";

const LIST_HREF = "/admin/certificates";

function CertificateNotFound() {
  return (
    <EmptyState
      icon={FileXIcon}
      title="Certificate not found"
      description="This certificate may have been deleted or the link is incorrect."
      action={
        <Button asChild variant="outline">
          <Link href={LIST_HREF}>Back to certificates</Link>
        </Button>
      }
    />
  );
}

export function CertificateCreateView() {
  const router = useRouter();

  const handleSubmit = async (values: CertificateFormValues) => {
    try {
      const certificate = await certificatesApi.create(values);
      toast.success(isCertificatePublic(certificate) ? "Certificate published" : "Certificate saved", {
        description: `${certificate.code} · ${certificate.number}`,
      });
      router.push(LIST_HREF);
    } catch {
      toast.error("Couldn't add the certificate", { description: "Please try again." });
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        backHref={LIST_HREF}
        backLabel="Certificates"
        title="New certificate"
        description="Upload the document, copy its details and describe it in every language."
      />
      <CertificateForm mode="create" onSubmit={handleSubmit} onCancel={() => router.push(LIST_HREF)} />
    </div>
  );
}

export function CertificateEditView({ id }: { id: string }) {
  const router = useRouter();
  const { data: certificate, isLoading, error, refetch } = useCertificate(id);

  const handleSubmit = async (values: CertificateFormValues) => {
    try {
      await certificatesApi.update(id, values);
      toast.success("Changes saved", { description: `${values.code} · ${values.number}` });
      router.push(LIST_HREF);
    } catch {
      toast.error("Couldn't save changes", { description: "Please try again." });
    }
  };

  return (
    <div className="grid gap-6">
      <PageHeader
        backHref={LIST_HREF}
        backLabel="Certificates"
        title="Edit certificate"
        description={certificate ? `${certificate.code} · ${certificate.name.ru}` : undefined}
      />
      {isLoading ? (
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="grid gap-6 lg:col-span-2">
            <Skeleton className="h-80 rounded-2xl" />
            <Skeleton className="h-64 rounded-2xl" />
          </div>
          <Skeleton className="h-[32rem] rounded-2xl" />
        </div>
      ) : error instanceof CertificateNotFoundError ? (
        <CertificateNotFound />
      ) : error || !certificate ? (
        <ErrorState onRetry={refetch} />
      ) : (
        <CertificateForm
          mode="edit"
          defaultValues={{
            code: certificate.code,
            number: certificate.number,
            issuer: certificate.issuer,
            issuedAt: certificate.issuedAt,
            noExpiry: certificate.expiresAt === null,
            expiresAt: certificate.expiresAt ?? "",
            nameRu: certificate.name.ru,
            nameTk: certificate.name.tk,
            nameEn: certificate.name.en,
            descriptionRu: certificate.description.ru,
            descriptionTk: certificate.description.tk,
            descriptionEn: certificate.description.en,
            file: certificate.file,
            status: certificate.status,
          }}
          onSubmit={handleSubmit}
          onCancel={() => router.push(LIST_HREF)}
        />
      )}
    </div>
  );
}
