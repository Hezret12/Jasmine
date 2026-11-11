"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { vacanciesApi } from "@/features/careers/api";
import type { Vacancy } from "@/features/careers/types";

interface DeleteVacancyDialogProps {
  vacancy: Vacancy | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteVacancyDialog({ vacancy, onOpenChange, onDeleted }: DeleteVacancyDialogProps) {
  return (
    <ConfirmDialog
      open={!!vacancy}
      onOpenChange={onOpenChange}
      variant="destructive"
      title="Delete this vacancy?"
      description={
        <>
          <span className="font-medium text-foreground">{vacancy?.title.ru}</span> will be removed from the site in every
          language. Applications already received stay in the inbox. This can&apos;t be undone — switch it to draft instead
          if you only want to close the position.
        </>
      }
      confirmLabel="Delete vacancy"
      onConfirm={async () => {
        if (!vacancy) return;
        try {
          await vacanciesApi.remove(vacancy.slug);
          toast.success("Vacancy deleted", { description: vacancy.title.ru });
          onDeleted?.();
        } catch {
          toast.error("Couldn't delete the vacancy", { description: "Please try again." });
        }
      }}
    />
  );
}
