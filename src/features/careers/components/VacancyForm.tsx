"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { PUBLISH_STATUS_OPTIONS } from "@/lib/publish-status";
import { slugify } from "@/lib/slug";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { EMPLOYMENT_TYPE_OPTIONS } from "@/features/careers/constants";
import { vacancyFormSchema, type VacancyFormValues } from "@/features/careers/schemas";
import { todayIsoDate } from "@/features/news/utils";

interface VacancyFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<VacancyFormValues>;
  onSubmit: (values: VacancyFormValues) => Promise<void>;
  onCancel: () => void;
}

const LANGUAGES = [
  {
    key: "Ru",
    title: "Russian",
    description: "Shown on the Russian version of the site (/ru).",
    placeholders: { title: "Оператор линии розлива", department: "Производство", location: "Ашхабад" },
  },
  {
    key: "Tk",
    title: "Turkmen",
    description: "Shown on the Turkmen version of the site (/tk).",
    placeholders: { title: "Guýujy liniýanyň operatory", department: "Önümçilik", location: "Aşgabat" },
  },
  {
    key: "En",
    title: "English",
    description: "Shown on the English version of the site (/en).",
    placeholders: { title: "Bottling line operator", department: "Production", location: "Ashgabat" },
  },
] as const;

const LISTS = [
  { field: "responsibilities", label: "Responsibilities" },
  { field: "requirements", label: "Requirements" },
  { field: "benefits", label: "What we offer" },
] as const;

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
  slug: "",
  employmentType: "full_time",
  publishedAt: "",
  status: "draft",
};

export function VacancyForm({ mode, defaultValues, onSubmit, onCancel }: VacancyFormProps) {
  const form = useForm<VacancyFormValues>({
    resolver: zodResolver(vacancyFormSchema),
    defaultValues: { ...EMPTY, publishedAt: todayIsoDate(), ...defaultValues },
    mode: "onTouched",
  });
  const { isSubmitting, isDirty } = form.formState;

  // For new vacancies the URL follows the English title (Latin letters) until the editor changes it by hand.
  const syncSlug = (title: string) => {
    if (mode === "create" && !form.getFieldState("slug").isDirty) {
      form.setValue("slug", slugify(title), { shouldValidate: form.formState.isSubmitted });
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main column: the vacancy in every language */}
          <div className="grid gap-6 lg:col-span-2">
            {LANGUAGES.map((language) => (
              <FormSection key={language.key} title={`${language.title} content`} description={language.description}>
                <FormField
                  control={form.control}
                  name={`title${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Position title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder={language.placeholders.title}
                          {...field}
                          onChange={(event) => {
                            field.onChange(event);
                            if (language.key === "En") syncSlug(event.target.value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <FormField
                    control={form.control}
                    name={`department${language.key}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Department</FormLabel>
                        <FormControl>
                          <Input placeholder={language.placeholders.department} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name={`location${language.key}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Location</FormLabel>
                        <FormControl>
                          <Input placeholder={language.placeholders.location} {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name={`summary${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Summary</FormLabel>
                      <FormControl>
                        <Textarea rows={2} className="min-h-16" {...field} />
                      </FormControl>
                      <FormDescription>One or two sentences, shown on the vacancy list and at the top of the page.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {LISTS.map((list) => (
                  <FormField
                    key={list.field}
                    control={form.control}
                    name={`${list.field}${language.key}`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{list.label}</FormLabel>
                        <FormControl>
                          <Textarea rows={4} className="min-h-24" {...field} />
                        </FormControl>
                        <FormDescription>One point per line.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                ))}
              </FormSection>
            ))}
          </div>

          {/* Side column: publishing settings */}
          <div className="grid gap-6 lg:sticky lg:top-24">
            <FormSection title="Publishing">
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Status</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger onBlur={field.onBlur}>
                          <SelectValue placeholder="Select a status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {PUBLISH_STATUS_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.value === "published" ? "Open (published)" : "Draft / closed"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>Only open vacancies are shown on the site and accept applications.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="employmentType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Employment type</FormLabel>
                    <Select value={field.value ?? ""} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger onBlur={field.onBlur}>
                          <SelectValue placeholder="Select a type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {EMPLOYMENT_TYPE_OPTIONS.map((option) => (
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
                    <FormLabel>Opening date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL</FormLabel>
                    <FormControl>
                      <Input className="font-mono text-[13px]" placeholder="bottling-line-operator" {...field} />
                    </FormControl>
                    <FormDescription className="break-all">/careers/{field.value || "…"}</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>
          </div>
        </div>

        <FormActions>
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || (mode === "edit" && !isDirty)}>
            {isSubmitting && <Spinner />}
            {mode === "create" ? "Create vacancy" : "Save changes"}
          </Button>
        </FormActions>
      </form>
    </Form>
  );
}
