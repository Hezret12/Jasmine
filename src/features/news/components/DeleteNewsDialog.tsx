"use client";

import { toast } from "sonner";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { newsApi } from "@/features/news/api";
import type { NewsArticle } from "@/features/news/types";
import { inLocale } from "@/lib/localized";

interface DeleteNewsDialogProps {
  article: NewsArticle | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteNewsDialog({ article, onOpenChange, onDeleted }: DeleteNewsDialogProps) {
  const { locale, t, rich } = useAdminI18n();
  const r = t.news.remove;
  return (
    <ConfirmDialog
      open={!!article}
      onOpenChange={onOpenChange}
      variant="destructive"
      title={r.title}
      description={rich(r.text, { name: <span className="font-medium text-foreground">{(article ? inLocale(article.title, locale) : undefined)}</span> })}
      confirmLabel={r.confirm}
      onConfirm={async () => {
        if (!article) return;
        try {
          await newsApi.remove(article.slug);
          toast.success(r.deleted, { description: inLocale(article.title, locale) });
          onDeleted?.();
        } catch {
          toast.error(r.failed, { description: t.shell.toasts.tryAgain });
        }
      }}
    />
  );
}
