"use client";

import { toast } from "sonner";

import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { newsApi } from "@/features/news/api";
import type { NewsArticle } from "@/features/news/types";

interface DeleteNewsDialogProps {
  article: NewsArticle | null;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}

export function DeleteNewsDialog({ article, onOpenChange, onDeleted }: DeleteNewsDialogProps) {
  return (
    <ConfirmDialog
      open={!!article}
      onOpenChange={onOpenChange}
      variant="destructive"
      title="Delete this article?"
      description={
        <>
          <span className="font-medium text-foreground">{article?.title.ru}</span> will be removed from the site in every
          language. This can&apos;t be undone — switch it to draft instead if you only want to hide it.
        </>
      }
      confirmLabel="Delete article"
      onConfirm={async () => {
        if (!article) return;
        try {
          await newsApi.remove(article.slug);
          toast.success("Article deleted", { description: article.title.ru });
          onDeleted?.();
        } catch {
          toast.error("Couldn't delete the article", { description: "Please try again." });
        }
      }}
    />
  );
}
