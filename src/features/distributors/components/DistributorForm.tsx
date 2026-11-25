"use client";

import { useEffect, useMemo } from "react";
import { useForm } from "react-hook-form";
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
import { distributorsApi } from "@/features/distributors/api";
import { createDistributorFormSchema, type DistributorFormValues } from "@/features/distributors/schemas";

const SUFFIX: Record<Locale, "Tk" | "Ru" | "En"> = { tk: "Tk", ru: "Ru", en: "En" };

export const EMPTY_DISTRIBUTOR: DistributorFormValues = {
  name: "",
  phone: "",
  regionTk: "",
  regionRu: "",
  regionEn: "",
  cityTk: "",
  cityRu: "",
  cityEn: "",
  addressTk: "",
  addressRu: "",
  addressEn: "",
  sortOrder: "",
  status: "published",
};

interface DistributorFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<DistributorFormValues>;
  /** Called with validated values. Throwing keeps the form open; the caller shows the error toast. */
  onSubmit: (values: DistributorFormValues) => Promise<void>;
  onCancel: () => void;
}

/** Company name and phone, the address in every language of the site, and publishing. */
export function DistributorForm({ mode, defaultValues, onSubmit, onCancel }: DistributorFormProps) {
  const { t, fmt } = useAdminI18n();
  const d = t.distributors;
  const f = d.form;
  const shell = t.shell;
  const schema = useMemo(() => createDistributorFormSchema(d.validation), [d.validation]);
  const form = useForm<DistributorFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ...EMPTY_DISTRIBUTOR, ...defaultValues },
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });
  const { isSubmitting, isDirty } = form.formState;

  // A new distributor goes to the end of the list unless the editor picks a place.
  useEffect(() => {
    if (mode !== "create") return;
    distributorsApi
      .nextOrder()
      .then((order) => !form.getFieldState("sortOrder").isDirty && form.setValue("sortOrder", String(order)))
      .catch(() => form.setValue("sortOrder", "0"));
  }, [mode, form]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <FormSection title={f.mainTitle} description={f.mainText}>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{f.name}</FormLabel>
                  <FormControl>
                    <Input autoComplete="off" placeholder={f.namePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{f.phone}</FormLabel>
                  <FormControl>
                    <Input type="tel" inputMode="tel" autoComplete="off" placeholder={f.phonePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </FormSection>

        {contentLocales.map((language) => {
          const suffix = SUFFIX[language];
          return (
            <FormSection
              key={language}
              title={`${f.locationTitle} · ${languageLabel(shell, language)}`}
              description={withOptionalHint(shell, language, fmt(f.locationText, { language: shell.languages[language], path: `/${language}` }))}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name={`region${suffix}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.region}</FormLabel>
                      <FormControl>
                        <Input lang={language} placeholder={language === "tk" ? f.regionPlaceholder : undefined} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`city${suffix}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{f.city}</FormLabel>
                      <FormControl>
                        <Input lang={language} placeholder={language === "tk" ? f.cityPlaceholder : undefined} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`address${suffix}`}
                  render={({ field }) => (
                    <FormItem className="sm:col-span-2">
                      <FormLabel>{f.address}</FormLabel>
                      <FormControl>
                        <Input lang={language} placeholder={f.addressPlaceholder} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </FormSection>
          );
        })}

        <FormSection title={shell.publishing.title}>
          <div className="grid gap-5 sm:grid-cols-2">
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
        </FormSection>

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
