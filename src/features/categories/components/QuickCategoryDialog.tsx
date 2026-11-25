"use client";

import { toast } from "sonner";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { categoriesApi } from "@/features/categories/api";
import { CategoryForm } from "@/features/categories/components/CategoryForm";
import type { ProductCategory } from "@/features/categories/types";
import { inLocale } from "@/lib/localized";

interface QuickCategoryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (category: ProductCategory) => void;
}

/** Creates a category without leaving the product form; the new category is selected right away. */
export function QuickCategoryDialog({ open, onOpenChange, onCreated }: QuickCategoryDialogProps) {
  const { locale, t } = useAdminI18n();
  const c = t.categories;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{c.form.quickAdd}</DialogTitle>
          <DialogDescription>{c.form.quickAddText}</DialogDescription>
        </DialogHeader>
        {open && (
          <CategoryForm
            compact
            mode="create"
            onCancel={() => onOpenChange(false)}
            onSubmit={async (values) => {
              try {
                const category = await categoriesApi.create(values);
                toast.success(c.views.created, { description: inLocale(category.name, locale) });
                onCreated(category);
                onOpenChange(false);
              } catch (error) {
                toast.error(c.views.createFailed, { description: error instanceof Error && error.message ? error.message : t.shell.toasts.tryAgain });
              }
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
