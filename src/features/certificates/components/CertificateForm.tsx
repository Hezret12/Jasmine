"use client";

import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { publishStatusOptions } from "@/lib/publish-status";
import { contentLocales, type Locale } from "@/i18n/config";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { languageLabel, withOptionalHint } from "@/components/admin/language-label";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { CertificateFileField } from "@/features/certificates/components/CertificateFileField";
import { createCertificateFormSchema, type CertificateFormValues } from "@/features/certificates/schemas";

interface CertificateFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<CertificateFormValues>;
  onSubmit: (values: CertificateFormValues) => Promise<void>;
  onCancel: () => void;
}

/** Form field suffix per site language: `nameRu`, `nameTk`, `nameEn`. */
const FIELD_SUFFIX: Record<Locale, "Ru" | "Tk" | "En"> = { ru: "Ru", tk: "Tk", en: "En" };


export function CertificateForm({ mode, defaultValues, onSubmit, onCancel }: CertificateFormProps) {
  const { t, fmt } = useAdminI18n();
  const f = t.certificates.form;
  const shell = t.shell;
  const schema = useMemo(() => createCertificateFormSchema(t.certificates.validation), [t.certificates.validation]);
  const form = useForm<CertificateFormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      code: "",
      number: "",
      issuer: "",
      issuedAt: "",
      noExpiry: false,
      expiresAt: "",
      nameRu: "",
      nameTk: "",
      nameEn: "",
      descriptionRu: "",
      descriptionTk: "",
      descriptionEn: "",
      file: null,
      status: "draft",
      ...defaultValues,
    },
    // Fields are checked when Save is clicked, not while typing.
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });
  const { isSubmitting, isDirty } = form.formState;
  const noExpiry = useWatch({ control: form.control, name: "noExpiry" });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main column: what the document says, then the copy for each language */}
          <div className="grid gap-6 lg:col-span-2">
            <FormSection title={f.detailsTitle} description={f.detailsText}>
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.code}</FormLabel>
                      <FormControl>
                        <Input placeholder="ISO 22000:2018" {...field} />
                      </FormControl>
                      <FormDescription>{f.codeHint}</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.number}</FormLabel>
                      <FormControl>
                        <Input className="font-mono text-[13px]" placeholder="TM-TDS-0001" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="issuer"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{f.issuer}</FormLabel>
                    <FormControl>
                      <Input placeholder="Türkmenstandartlary" {...field} />
                    </FormControl>
                    <FormDescription>{f.issuerHint}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="issuedAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.issuedAt}</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="expiresAt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.expiresAt}</FormLabel>
                      <FormControl>
                        <Input type="date" disabled={noExpiry} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="noExpiry"
                render={({ field }) => (
                  <FormItem className="flex items-center gap-2.5">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={(checked) => {
                          field.onChange(checked === true);
                          if (checked === true) form.setValue("expiresAt", "");
                          void form.trigger("expiresAt");
                        }}
                      />
                    </FormControl>
                    <FormLabel className="font-normal">{f.noExpiry}</FormLabel>
                  </FormItem>
                )}
              />
            </FormSection>

            {contentLocales.map((language) => {
              const suffix = FIELD_SUFFIX[language];
              const placeholders = t.certificates.placeholders[language];
              return (
              <FormSection
                key={language}
                title={fmt(shell.contentIn, { language: languageLabel(shell, language) })}
                description={withOptionalHint(shell, language, fmt(f.languageText, { language: shell.languages[language], path: `/${language}` }))}
              >
                <FormField
                  control={form.control}
                  name={`name${suffix}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.name}</FormLabel>
                      <FormControl>
                        <Input lang={language} placeholder={placeholders.name} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`description${suffix}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.description}</FormLabel>
                      <FormControl>
                        <Textarea rows={2} className="min-h-16" lang={language} placeholder={placeholders.description} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormSection>
              );
            })}
          </div>

          {/* Side column: the document and publishing */}
          <div className="grid gap-6 lg:sticky lg:top-0">
            <FormSection title={f.documentTitle} description={f.documentText}>
              <FormField
                control={form.control}
                name="file"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className="sr-only">{f.file}</FormLabel>
                    <CertificateFileField value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={fieldState.invalid} />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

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
