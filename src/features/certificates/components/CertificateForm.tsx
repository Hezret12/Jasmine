"use client";

import { useForm, useWatch, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeOffIcon, TriangleAlertIcon } from "lucide-react";

import { PUBLISH_STATUS_OPTIONS } from "@/lib/publish-status";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { CertificateFileField } from "@/features/certificates/components/CertificateFileField";
import { EXPIRING_SOON_DAYS } from "@/features/certificates/constants";
import { certificateFormSchema, type CertificateFormValues } from "@/features/certificates/schemas";
import { certificateValidity } from "@/features/certificates/utils";

interface CertificateFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<CertificateFormValues>;
  onSubmit: (values: CertificateFormValues) => Promise<void>;
  onCancel: () => void;
}

const LANGUAGES = [
  {
    key: "Ru",
    title: "Russian",
    description: "Shown on the Russian version of the site (/ru).",
    placeholders: { name: "Сертификат соответствия: напитки на чёрном чае", description: "Что подтверждает сертификат — одно-два предложения." },
  },
  {
    key: "Tk",
    title: "Turkmen",
    description: "Shown on the Turkmen version of the site (/tk).",
    placeholders: { name: "Laýyklyk sertifikaty: gara çaý esasly içgiler", description: "Sertifikat nämäni tassyklaýar — bir-iki sözlem." },
  },
  {
    key: "En",
    title: "English",
    description: "Shown on the English version of the site (/en).",
    placeholders: { name: "Certificate of conformity: black tea drinks", description: "What the certificate confirms — one or two sentences." },
  },
] as const;

/** Tells the editor up front when a published certificate won't be on the site, or soon won't be. */
function VisibilityNotice({ control }: { control: Control<CertificateFormValues> }) {
  const [status, noExpiry, expiresAt] = useWatch({ control, name: ["status", "noExpiry", "expiresAt"] });
  if (status !== "published" || noExpiry || !/^\d{4}-\d{2}-\d{2}$/.test(expiresAt)) return null;

  const validity = certificateValidity({ expiresAt });
  if (validity === "expired") {
    return (
      <Alert variant="destructive">
        <EyeOffIcon />
        <AlertDescription>This certificate has expired, so it won&apos;t appear on the site. Upload the renewed one instead.</AlertDescription>
      </Alert>
    );
  }
  if (validity === "expiring") {
    return (
      <Alert variant="warning">
        <TriangleAlertIcon />
        <AlertDescription>
          Expires within {EXPIRING_SOON_DAYS} days. It stays on the site until the expiry date, then it&apos;s hidden automatically.
        </AlertDescription>
      </Alert>
    );
  }
  return null;
}

export function CertificateForm({ mode, defaultValues, onSubmit, onCancel }: CertificateFormProps) {
  const form = useForm<CertificateFormValues>({
    resolver: zodResolver(certificateFormSchema),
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
    mode: "onTouched",
  });
  const { isSubmitting, isDirty } = form.formState;
  const noExpiry = useWatch({ control: form.control, name: "noExpiry" });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <div className="grid items-start gap-6 lg:grid-cols-3">
          {/* Main column: what the document says, then the copy for each language */}
          <div className="grid gap-6 lg:col-span-2">
            <FormSection title="Certificate details" description="Copy these exactly as they are printed on the document.">
              <div className="grid gap-5 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="code"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Standard</FormLabel>
                      <FormControl>
                        <Input placeholder="ISO 22000:2018" {...field} />
                      </FormControl>
                      <FormDescription>Shown as the card title, e.g. ISO 22000:2018 or TDS.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="number"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Certificate number</FormLabel>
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
                    <FormLabel>Issued by</FormLabel>
                    <FormControl>
                      <Input placeholder="Türkmenstandartlary" {...field} />
                    </FormControl>
                    <FormDescription>The certification body named on the document.</FormDescription>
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
                      <FormLabel>Issue date</FormLabel>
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
                      <FormLabel>Valid until</FormLabel>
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
                    <FormLabel className="font-normal">No expiry date</FormLabel>
                  </FormItem>
                )}
              />
            </FormSection>

            {LANGUAGES.map((language) => (
              <FormSection key={language.key} title={`${language.title} content`} description={language.description}>
                <FormField
                  control={form.control}
                  name={`name${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Name</FormLabel>
                      <FormControl>
                        <Input placeholder={language.placeholders.name} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name={`description${language.key}`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea rows={2} className="min-h-16" placeholder={language.placeholders.description} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </FormSection>
            ))}
          </div>

          {/* Side column: the document and publishing */}
          <div className="grid gap-6 lg:sticky lg:top-24">
            <FormSection title="Document" description="The scan or PDF visitors open from the site.">
              <FormField
                control={form.control}
                name="file"
                render={({ field, fieldState }) => (
                  <FormItem>
                    <FormLabel className="sr-only">Certificate file</FormLabel>
                    <CertificateFileField value={field.value} onChange={field.onChange} onBlur={field.onBlur} invalid={fieldState.invalid} />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </FormSection>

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
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormDescription>Drafts and expired certificates are only visible in the admin.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <VisibilityNotice control={form.control} />
            </FormSection>
          </div>
        </div>

        <FormActions>
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
          <Button type="submit" disabled={isSubmitting || (mode === "edit" && !isDirty)}>
            {isSubmitting && <Spinner />}
            {mode === "create" ? "Add certificate" : "Save changes"}
          </Button>
        </FormActions>
      </form>
    </Form>
  );
}
