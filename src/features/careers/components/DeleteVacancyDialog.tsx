"use client";

import { toast } from "sonner";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { vacanciesApi } from "@/features/careers/api";
import type { Vacancy } from "@/features/careers/types";
import { inLocale } from "@/lib/localized";

interface DeleteVacancyDialogProps {
  vacancy: Vacancy | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteVacancyDialog({ vacancy, onOpenChange, onDeleted }: DeleteVacancyDialogProps) {
  const { locale, t, rich } = useAdminI18n();
  const r = t.careers.removeVacancy;
  return (
    <ConfirmDialog
      open={!!vacancy}
      onOpenChange={onOpenChange}
      variant="destructive"
      title={r.title}
      description={rich(r.text, { name: <span className="font-medium text-foreground">{(vacancy ? inLocale(vacancy.title, locale) : undefined)}</span> })}
      confirmLabel={r.confirm}
      onConfirm={async () => {
        if (!vacancy) return;
        try {
          await vacanciesApi.remove(vacancy.slug);
          toast.success(r.deleted, { description: inLocale(vacancy.title, locale) });
          onDeleted?.();
        } catch {
          toast.error(r.failed, { description: t.shell.toasts.tryAgain });
        }
      }}
    />
  );
}
