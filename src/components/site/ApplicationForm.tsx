"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CircleCheckIcon, FileTextIcon, PaperclipIcon, SendIcon, XIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, useFormField } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { submitApplication } from "@/features/careers/submit";
import { CV_ACCEPT } from "@/features/careers/constants";
import { createApplicationSchema, type ApplicationValues } from "@/features/careers/schemas";
import { formatFileSize } from "@/features/careers/utils";

const labelClass = "text-xs font-semibold tracking-wider text-muted-foreground uppercase";
const fieldClass = "h-12 rounded-xl px-4 shadow-none";

interface ApplicationFormProps {
  labels: Dictionary["careers"]["form"];
  locale: Locale;
  /** Vacancy the candidate applies to; `null` for a general application. */
  vacancySlug: string | null;
  /** Form heading (vacancy form or "Send your CV"). */
  title: string;
  className?: string;
}

const EMPTY: ApplicationValues = { name: "", phone: "", email: "", message: "", cv: null, consent: false };

interface CvPickerProps {
  file: File | null;
  labels: Dictionary["careers"]["form"];
  inputRef: React.RefObject<HTMLInputElement | null>;
  onChange: (file: File | null) => void;
  onBlur: () => void;
}

/**
 * CV field: the native file input stays the real control (keyboard-focusable, labelled
 * by the field label, announced as a file picker) but is visually hidden; the dashed box
 * is its `<label>`, so clicking it opens the picker. A chosen file shows as a removable chip.
 */
function CvPicker({ file, labels, inputRef, onChange, onBlur }: CvPickerProps) {
  const { formItemId } = useFormField();

  return (
    <>
      <FormControl>
        <input
          ref={inputRef}
          type="file"
          accept={CV_ACCEPT}
          className="peer sr-only"
          onBlur={onBlur}
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        />
      </FormControl>
      {file ? (
        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/40 p-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <FileTextIcon aria-hidden className="size-5" />
          </span>
          <span className="grid min-w-0 flex-1 leading-tight">
            <span className="truncate text-sm font-semibold">{file.name}</span>
            <span className="text-xs text-muted-foreground">{formatFileSize(file.size)}</span>
          </span>
          <button
            type="button"
            aria-label={labels.cvRemove}
            onClick={() => {
              onChange(null);
              if (inputRef.current) inputRef.current.value = "";
            }}
            className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-background hover:text-destructive focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            <XIcon aria-hidden className="size-4" />
          </button>
        </div>
      ) : (
        <label
          htmlFor={formItemId}
          className="flex w-full cursor-pointer items-center gap-3 rounded-xl border border-dashed border-input bg-background p-4 transition-colors peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/40 hover:border-primary/60 hover:bg-primary/5"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
            <PaperclipIcon aria-hidden className="size-5" />
          </span>
          <span className="grid leading-tight">
            <span className="text-sm font-semibold text-primary">{labels.cvChoose}</span>
            <span className="text-xs text-muted-foreground">{labels.cvHint}</span>
          </span>
        </label>
      )}
    </>
  );
}

/**
 * Job application: name, phone, optional email and cover letter, an optional CV
 * (PDF/DOC/DOCX up to 5 MB) and consent to data processing. After sending, the
 * form gives way to a confirmation with the option to send another.
 */
export function ApplicationForm({ labels, locale, vacancySlug, title, className }: ApplicationFormProps) {
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const fileInput = useRef<HTMLInputElement>(null);
  const confirmation = useRef<HTMLDivElement>(null);
  const schema = useMemo(() => createApplicationSchema(labels.errors), [labels.errors]);
  const form = useForm<ApplicationValues>({ resolver: zodResolver(schema), defaultValues: EMPTY });
  const { isSubmitting } = form.formState;

  // The confirmation is much shorter than the form; bring it into view so it isn't left above the fold.
  useEffect(() => {
    if (status === "success") confirmation.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [status]);

  const onSubmit = async (values: ApplicationValues) => {
    setStatus("idle");
    try {
      await submitApplication({ ...values, vacancySlug, locale });
      form.reset(EMPTY);
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div
        ref={confirmation}
        role="status"
        className={cn("grid animate-in justify-items-center gap-4 rounded-[1.5rem] border border-border bg-card p-8 text-center shadow-card duration-500 fade-in zoom-in-95", className)}
      >
        <span className="grid size-14 place-items-center rounded-full bg-success/15 text-success">
          <CircleCheckIcon aria-hidden className="size-7" />
        </span>
        <h3 className="text-xl font-bold">{labels.successTitle}</h3>
        <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{labels.successText}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-2 text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/40"
        >
          {labels.sendAnother}
        </button>
      </div>
    );
  }

  return (
    // A container: the phone/email pair sits side by side only when the form itself is wide enough
    // (not the screen) — so it stays one column in the narrow sticky column of a vacancy page.
    <div className={cn("@container rounded-[1.5rem] border border-border bg-card p-6 shadow-card sm:p-7", className)}>
      <h3 className="text-xl font-bold tracking-tight">{title}</h3>
      <p className="mt-1.5 text-sm text-muted-foreground">{labels.subtitle}</p>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate aria-label={title} className="mt-6 grid gap-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>{labels.name}</FormLabel>
                <FormControl>
                  <Input autoComplete="name" className={fieldClass} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid gap-4 @md:grid-cols-2">
            <FormField
              control={form.control}
              name="phone"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={labelClass}>{labels.phone}</FormLabel>
                  <FormControl>
                    <Input type="tel" autoComplete="tel" placeholder="+993" className={fieldClass} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className={labelClass}>
                    {labels.email}
                    <span className="font-normal tracking-normal normal-case">({labels.optional})</span>
                  </FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" className={fieldClass} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="message"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  {labels.message}
                  <span className="font-normal tracking-normal normal-case">({labels.optional})</span>
                </FormLabel>
                <FormControl>
                  <Textarea rows={4} placeholder={labels.messagePlaceholder} className="min-h-28 rounded-xl px-4 py-3 shadow-none" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="cv"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  {labels.cv}
                  <span className="font-normal tracking-normal normal-case">({labels.optional})</span>
                </FormLabel>
                <CvPicker
                  file={field.value}
                  labels={labels}
                  inputRef={fileInput}
                  onBlur={field.onBlur}
                  onChange={(file) => {
                    field.onChange(file);
                    void form.trigger("cv");
                  }}
                />
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="consent"
            render={({ field }) => (
              <FormItem>
                <div className="flex items-start gap-3">
                  <FormControl>
                    <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} className="mt-0.5" />
                  </FormControl>
                  <FormLabel className="text-sm leading-snug font-normal text-muted-foreground">{labels.consent}</FormLabel>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />

          <button
            type="submit"
            disabled={isSubmitting}
            className="group mt-1 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition-shadow outline-none hover:shadow-lg focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-60"
          >
            {isSubmitting ? labels.sending : labels.send}
            {isSubmitting ? <Spinner /> : <SendIcon aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />}
          </button>

          <div role="status" aria-live="polite">
            {status === "error" && (
              <p className="animate-in rounded-xl bg-destructive/15 px-4 py-3 text-sm text-destructive fade-in slide-in-from-bottom-2">{labels.error}</p>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}
