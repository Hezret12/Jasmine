"use client";

import { useMemo } from "react";
import { useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { publishStatusOptions } from "@/lib/publish-status";
import { contentLocales, type Locale } from "@/i18n/config";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { languageLabel, withOptionalHint } from "@/components/admin/language-label";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { NewsImagesField } from "@/features/news/components/NewsImagesField";
import { createNewsFormSchema, type NewsFormValues } from "@/features/news/schemas";
import { todayIsoDate } from "@/features/news/utils";

type FormControlType = Control<NewsFormValues>;

interface NewsFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<NewsFormValues>;
  onSubmit: (values: NewsFormValues) => Promise<void>;
  onCancel: () => void;
}

/** Form field suffix per site language: `titleRu`, `titleTk`, `titleEn`. */
const FIELD_SUFFIX: Record<Locale, "Ru" | "Tk" | "En"> = { ru: "Ru", tk: "Tk", en: "En" };

function CharacterCount({ control, name, max }: { control: FormControlType; name: keyof NewsFormValues; max: number }) {
  const value = useWatch({ control, name });
  const { formatNumber } = useAdminI18n();
  return (
    <span className="tabular-nums">
      {value?.length ?? 0} / {formatNumber(max)}
    </span>
  );
}

export function NewsForm({ mode, defaultValues, onSubmit, onCancel }: NewsFormProps) {
  const { t, fmt } = useAdminI18n();
  const f = t.news.form;
  const shell = t.shell;
  const schema = useMemo(() => createNewsFormSchema(t.news.validation), [t.news.validation]);
  const form = useForm<NewsFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      titleRu: "",
      titleTk: "",
      excerptRu: "",
      excerptTk: "",
      bodyRu: "",
      bodyTk: "",
      titleEn: "",
      excerptEn: "",
      bodyEn: "",
      images: [],
      publishedAt: todayIsoDate(),
      status: "draft",
      ...defaultValues,
    },
    // Fields are checked when Save is clicked, not while typing.
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });
  const { isSubmitting, isDirty } = form.formState;

  // For new articles the URL follows the Russian title until the editor changes it by hand.

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main column: the article in every language */}
          <div className="grid gap-6 lg:col-span-2">
            {contentLocales.map((language) => {
              const suffix = FIELD_SUFFIX[language];
              const placeholders = t.news.placeholders[language];
              return (
              <FormSection
                key={language}
                title={fmt(shell.contentIn, { language: languageLabel(shell, language) })}
                description={withOptionalHint(shell, language, fmt(f.languageText, { language: shell.languages[language], path: `/${language}` }))}
              >
                <FormField
                  control={form.control}
                  name={`title${suffix}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.title}</FormLabel>
                      <FormControl>
                        <Input
                          lang={language}
                          placeholder={placeholders.title}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`excerpt${suffix}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.summary}</FormLabel>
                      <FormControl>
                        <Textarea rows={2} className="min-h-16" lang={language} placeholder={placeholders.excerpt} {...field} />
                      </FormControl>
                      <FormDescription className="flex justify-between gap-4">
                        <span>{f.summaryHint}</span>
                        <CharacterCount control={form.control} name={`excerpt${suffix}`} max={200} />
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`body${suffix}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.body}</FormLabel>
                      <FormControl>
                        <Textarea rows={8} className="min-h-44" lang={language} placeholder={placeholders.body} {...field} />
                      </FormControl>
                      <FormDescription className="flex justify-between gap-4">
                        <span>{f.bodyHint}</span>
                        <CharacterCount control={form.control} name={`body${suffix}`} max={5000} />
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormSection>
              );
            })}
          </div>

          {/* Side column: publishing settings */}
          <div className="grid gap-6 lg:sticky lg:top-0">
            <FormSection title={shell.publishing.title}>
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{shell.publishing.status}</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger onBlur={field.onBlur}>
                          <SelectValue placeholder={shell.publishing.statusPlaceholder} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {publishStatusOptions(shell.status).map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>{f.statusHint}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="publishedAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{shell.publishing.publishedOn}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

            <FormSection title={f.photosTitle} description={f.photosText}>
              <FormField
                control={form.control}
                name="images"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className="sr-only">{f.photosTitle}</FormLabel>
                    <NewsImagesField value={field.value ?? []} onChange={field.onChange} onBlur={field.onBlur} invalid={fieldState.invalid} />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>
          </div>
        </div>

        <FormActions>
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            {shell.actions.cancel}
          </Button>
          <Button type="submit" disabled={isSubmitting || (mode === "edit" && !isDirty)}>
            {isSubmitting && <Spinner />}
            {mode === "create" ? f.submitCreate : shell.actions.save}
          </Button>
        </FormActions>
      </form>
    </Form>
  );
}
