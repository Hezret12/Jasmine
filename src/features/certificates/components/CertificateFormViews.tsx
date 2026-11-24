"use client";

import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { FileXIcon } from "lucide-react";

import { isNotFound } from "@/lib/action-result";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { PageHeader } from "@/components/admin/PageHeader";
import { EmptyState } from "@/components/admin/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { Skeleton } from "@/components/ui/skeleton";
import { certificatesApi } from "@/features/certificates/api";
import { CertificateForm } from "@/features/certificates/components/CertificateForm";
import { useCertificate } from "@/features/certificates/hooks";
import type { CertificateFormValues } from "@/features/certificates/schemas";
import { isCertificatePublic } from "@/features/certificates/utils";

interface EditorProps {
  onDone: () => void;
  onSaved: () => void;
}

const errorText = (error: unknown, fallback: string) => (error instanceof Error && error.message ? error.message : fallback);

function CertificateCreate({ onDone, onSaved }: EditorProps) {
  const { t } = useAdminI18n();
  const v = t.certificates.views;

  const handleSubmit = async (values: CertificateFormValues) => {
    try {
      const certificate = await certificatesApi.create(values);
      toast.success(isCertificatePublic(certificate) ? v.published : v.saved, { description: `${certificate.code} · ${certificate.number}` });
      onSaved();
      onDone();
    } catch (error) {
      toast.error(v.createFailed, { description: errorText(error, t.shell.toasts.tryAgain) });
    }
  };

  return <CertificateForm mode="create" onSubmit={handleSubmit} onCancel={onDone} />;
}

function CertificateEdit({ id, onDone, onSaved }: EditorProps & { id: string }) {
  const { t } = useAdminI18n();
  const v = t.certificates.views;
  const { data: certificate, isLoading, error, refetch } = useCertificate(id);

  const handleSubmit = async (values: CertificateFormValues) => {
    try {
      await certificatesApi.update(id, values);
      toast.success(t.shell.saveToasts.saved, { description: `${values.code} · ${values.number}` });
      onSaved();
      onDone();
    } catch (error) {
      toast.error(v.saveFailed, { description: errorText(error, t.shell.toasts.tryAgain) });
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid gap-6 lg:col-span-2">
          <Skeleton className="h-80 rounded-2xl" />
          <Skeleton className="h-64 rounded-2xl" />
        </div>
        <Skeleton className="h-[32rem] rounded-2xl" />
      </div>
    );
  }
  if (isNotFound(error)) return <EmptyState icon={FileXIcon} title={v.notFoundTitle} description={v.notFoundText} />;
  if (error || !certificate) return <ErrorState onRetry={refetch} />;

  return (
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
      onCancel={onDone}
    />
  );
}

const LIST_HREF = "/admin/certificates";

export function CertificateCreateView() {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.certificates.titles.list} title={t.certificates.titles.create} description={t.certificates.views.createText} />
      <CertificateCreate onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}

export function CertificateEditView({ id }: { id: string }) {
  const router = useRouter();
  const { t } = useAdminI18n();
  return (
    <div className="grid gap-6">
      <PageHeader backHref={LIST_HREF} backLabel={t.certificates.titles.list} title={t.certificates.titles.edit} />
      <CertificateEdit id={id} onDone={() => router.push(LIST_HREF)} onSaved={() => router.refresh()} />
    </div>
  );
}
