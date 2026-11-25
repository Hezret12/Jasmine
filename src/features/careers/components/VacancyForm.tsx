"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { PUBLISH_STATUSES } from "@/lib/publish-status";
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
import { employmentOptions } from "@/features/careers/constants";
import { createVacancyFormSchema, type VacancyFormValues } from "@/features/careers/schemas";
import { todayIsoDate } from "@/features/news/utils";

interface VacancyFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<VacancyFormValues>;
  onSubmit: (values: VacancyFormValues) => Promise<void>;
  onCancel: () => void;
}

/** Form field suffix per site language: `titleRu`, `titleTk`, `titleEn`. */
const FIELD_SUFFIX: Record<Locale, "Ru" | "Tk" | "En"> = { ru: "Ru", tk: "Tk", en: "En" };

const LISTS = ["responsibilities", "requirements", "benefits"] as const;

const EMPTY: VacancyFormValues = {
  titleRu: "",
  departmentRu: "",
  locationRu: "",
  summaryRu: "",
  responsibilitiesRu: "",
  requirementsRu: "",
  benefitsRu: "",
  titleTk: "",
  departmentTk: "",
  locationTk: "",
  summaryTk: "",
  responsibilitiesTk: "",
  requirementsTk: "",
  benefitsTk: "",
  titleEn: "",
  departmentEn: "",
  locationEn: "",
  summaryEn: "",
  responsibilitiesEn: "",
  requirementsEn: "",
  benefitsEn: "",
  employmentType: "full_time",
  publishedAt: "",
  status: "draft",
};

export function VacancyForm({ mode, defaultValues, onSubmit, onCancel }: VacancyFormProps) {
  const { t, fmt } = useAdminI18n();
  const f = t.careers.vacancyForm;
  const shell = t.shell;
  const schema = useMemo(() => createVacancyFormSchema(t.careers.validation), [t.careers.validation]);
  const form = useForm<VacancyFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ...EMPTY, publishedAt: todayIsoDate(), ...defaultValues },
    // Fields are checked when Save is clicked, not while typing.
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });
  const { isSubmitting, isDirty } = form.formState;


  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main column: the vacancy in every language */}
          <div className="grid gap-6 lg:col-span-2">
            {contentLocales.map((language) => {
              const suffix = FIELD_SUFFIX[language];
              const placeholders = t.careers.placeholders[language];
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
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name={`department${suffix}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{f.department}</FormLabel>
                        <FormControl>
                          <Input lang={language} placeholder={placeholders.department} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`location${suffix}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{f.location}</FormLabel>
                        <FormControl>
                          <Input lang={language} placeholder={placeholders.location} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name={`summary${suffix}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.summary}</FormLabel>
                      <FormControl>
                        <Textarea lang={language} rows={2} className="min-h-16" {...field} />
                      </FormControl>
                      <FormDescription>{f.summaryHint}</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {LISTS.map((list) => (
                  <FormField
                    key={list}
                    control={form.control}
                    name={`${list}${suffix}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{f[list]}</FormLabel>
                        <FormControl>
                          <Textarea lang={language} rows={4} className="min-h-24" {...field} />
                        </FormControl>
                        <FormDescription>{f.listHint}</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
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
                        {PUBLISH_STATUSES.map((status) => (
                          <SelectItem key={status} value={status}>
                            {status === "published" ? t.careers.vacancyStatus.openPublished : t.careers.vacancyStatus.closed}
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
                name="employmentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{f.employmentType}</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger onBlur={field.onBlur}>
                          <SelectValue placeholder={f.employmentPlaceholder} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {employmentOptions(t.careers).map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="publishedAt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{f.openedOn}</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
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
