"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { SendIcon } from "lucide-react";

import type { Dictionary } from "@/i18n";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import type { Locale } from "@/i18n/config";
import { sendContactMessage } from "@/features/contact/api";
import { createContactSchema, type ContactValues } from "@/features/contact/schemas";

const labelClass = "text-xs font-semibold tracking-wider text-muted-foreground uppercase";
const fieldClass = "h-12 rounded-xl px-4 shadow-none";

type Status = "idle" | "success" | "error";

export function ContactForm({ labels, locale }: { labels: Dictionary["contacts"]["form"]; locale: Locale }) {
  const [status, setStatus] = useState<Status>("idle");
  const schema = useMemo(() => createContactSchema(labels.errors), [labels.errors]);
  const form = useForm<ContactValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", phone: "", email: "", message: "" },
  });
  const { isSubmitting } = form.formState;

  const onSubmit = async (values: ContactValues) => {
    try {
      if (!(await sendContactMessage(values, locale))) throw new Error("Not sent");
      form.reset();
      setStatus("success");
    } catch {
      setStatus("error");
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate aria-label={labels.title} className="grid gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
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
          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel className={labelClass}>
                  {labels.phone}
                  <span className="font-normal tracking-normal normal-case">({labels.optional})</span>
                </FormLabel>
                <FormControl>
                  <Input type="tel" autoComplete="tel" className={fieldClass} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>{labels.email}</FormLabel>
              <FormControl>
                <Input type="email" autoComplete="email" className={fieldClass} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel className={labelClass}>{labels.message}</FormLabel>
              <FormControl>
                <Textarea rows={5} className="min-h-32 rounded-xl px-4 py-3 shadow-none" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition-shadow outline-none hover:shadow-lg focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:opacity-60"
        >
          {isSubmitting ? labels.sending : labels.send}
          {isSubmitting ? <Spinner /> : <SendIcon aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />}
        </button>

        <div role="status" aria-live="polite">
          {status === "success" && (
            <p className="animate-in rounded-xl bg-success/15 px-4 py-3 text-sm text-success fade-in slide-in-from-bottom-2">
              {labels.success}
            </p>
          )}
          {status === "error" && (
            <p className="animate-in rounded-xl bg-destructive/15 px-4 py-3 text-sm text-destructive fade-in slide-in-from-bottom-2">
              {labels.error}
            </p>
          )}
        </div>
      </form>
    </Form>
  );
}
