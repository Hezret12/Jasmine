"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { cn } from "@/lib/utils";
import { slugify } from "@/lib/slug";
import { contentLocales, type Locale } from "@/i18n/config";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { languageLabel } from "@/components/admin/language-label";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { categoriesApi } from "@/features/categories/api";
import { createCategoryFormSchema, type CategoryFormValues } from "@/features/categories/schemas";

const FIELD: Record<Locale, "nameTk" | "nameRu" | "nameEn"> = { tk: "nameTk", ru: "nameRu", en: "nameEn" };
const EMPTY: CategoryFormValues = { nameTk: "", nameRu: "", nameEn: "", slug: "", sortOrder: "" };

interface CategoryFormProps {
  mode: "create" | "edit";
  /** The category being edited, so its own ID does not count as taken. */
  categoryId?: string;
  defaultValues?: Partial<CategoryFormValues>;
  /** Called with validated values. Throwing keeps the form open; the caller shows the error toast. */
  onSubmit: (values: CategoryFormValues) => Promise<void>;
  onCancel: () => void;
  /** Inside a small dialog: one column and a plain button row instead of the sticky bar. */
  compact?: boolean;
}

/**
 * Category names in every language, its ID and its place in the filter. The ID follows
 * the Turkmen name until the editor changes it; whether it is free is checked on save.
 */
export function CategoryForm({ mode, categoryId, defaultValues, onSubmit, onCancel, compact = false }: CategoryFormProps) {
  const { t } = useAdminI18n();
  const c = t.categories;
  const f = c.form;
  const shell = t.shell;
  const schema = useMemo(() => createCategoryFormSchema(c.validation), [c.validation]);
  const form = useForm<CategoryFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ...EMPTY, ...defaultValues },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });
  const { isSubmitting, isDirty } = form.formState;

  // A new category goes to the end of the filter unless the editor picks a place.
  useEffect(() => {
    if (mode !== "create") return;
    categoriesApi
      .nextOrder()
      .then((order) => !form.getFieldState("sortOrder").isDirty && form.setValue("sortOrder", String(order)))
      .catch(() => form.setValue("sortOrder", "0"));
  }, [mode, form]);

  const syncSlug = (turkmenName: string) => {
    if (mode === "create" && !form.getFieldState("slug").isDirty) form.setValue("slug", slugify(turkmenName).slice(0, 40));
  };

  const submit = async (values: CategoryFormValues) => {
    try {
      if (!(await categoriesApi.isSlugFree(values.slug, categoryId))) {
        form.setError("slug", { message: c.views.slugTaken }, { shouldFocus: true });
        return;
      }
    } catch {
      // The server checks again on save.
    }
    await onSubmit(values);
  };

  const names = (
    <div className={cn("grid gap-5", !compact && "sm:grid-cols-3")}>
      {contentLocales.map((language) => (
        <FormField
          key={language}
          control={form.control}
          name={FIELD[language]}
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                {f.name} · {languageLabel(shell, language)}
              </FormLabel>
              <FormControl>
                <Input
                  lang={language}
                  autoComplete="off"
                  {...field}
                  onChange={(event) => {
                    field.onChange(event);
                    if (language === "tk") syncSlug(event.target.value);
                  }}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
      ))}
    </div>
  );

  const settings = (
    <div className={cn("grid gap-5", !compact && "sm:grid-cols-2")}>
      <FormField
        control={form.control}
        name="slug"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{f.slug}</FormLabel>
            <FormControl>
              <Input className="font-mono text-[13px]" autoComplete="off" autoCapitalize="none" spellCheck={false} {...field} />
            </FormControl>
            <FormDescription>{f.slugHint}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
      <FormField
        control={form.control}
        name="sortOrder"
        render={({ field }) => (
          <FormItem>
            <FormLabel>{f.order}</FormLabel>
            <FormControl>
              <Input inputMode="numeric" className="tabular-nums" {...field} />
            </FormControl>
            <FormDescription>{f.orderHint}</FormDescription>
            <FormMessage />
          </FormItem>
        )}
      />
    </div>
  );

  const buttons = (
    <>
      <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
        {shell.actions.cancel}
      </Button>
      <Button type="submit" disabled={isSubmitting || (mode === "edit" && !isDirty)}>
        {isSubmitting && <Spinner />}
        {mode === "create" ? f.submitCreate : shell.actions.save}
      </Button>
    </>
  );

  return (
    <Form {...form}>
      <form
        onSubmit={(event) => {
          // Inside the product form's dialog: never submit the product form as well.
          event.stopPropagation();
          void form.handleSubmit(submit)(event);
        }}
        noValidate
        className="grid gap-6"
      >
        {compact ? (
          <>
            {names}
            {settings}
            <div className="flex justify-end gap-2">{buttons}</div>
          </>
        ) : (
          <>
            <FormSection title={f.namesTitle} description={f.namesText}>
              {names}
            </FormSection>
            <FormSection title={f.settingsTitle}>{settings}</FormSection>
            <FormActions>{buttons}</FormActions>
          </>
        )}
      </form>
    </Form>
  );
}
