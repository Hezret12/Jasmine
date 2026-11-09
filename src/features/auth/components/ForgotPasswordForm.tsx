"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, MailCheckIcon } from "lucide-react";

import type { Dictionary } from "@/i18n";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authApi } from "@/features/auth/api";
import { createForgotPasswordSchema, type ForgotPasswordValues } from "@/features/auth/schemas";

export function ForgotPasswordForm({ labels }: { labels: Dictionary["auth"] }) {
  const t = labels.reset;
  const [sentTo, setSentTo] = useState<string | null>(null);
  const schema = useMemo(() => createForgotPasswordSchema(labels.errors), [labels.errors]);
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });
  const { isSubmitting } = form.formState;

  const onSubmit = async (values: ForgotPasswordValues) => {
    const result = await authApi.requestPasswordReset(values);
    setSentTo(result.email);
  };

  if (sentTo) {
    return (
      <div className="grid gap-6 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-success/12 text-success">
          <MailCheckIcon className="size-6" />
        </span>
        <div className="grid gap-2">
          <h1 className="text-3xl font-bold tracking-tight">{t.sentTitle}</h1>
          <p className="text-sm text-muted-foreground">
            {t.sentLead} <span className="font-medium text-foreground">{sentTo}</span> {t.sentTail}
          </p>
        </div>
        <Button asChild variant="outline" className="h-11 rounded-full font-semibold">
          <Link href="/login">
            <ArrowLeftIcon />
            {t.back}
          </Link>
        </Button>
        <button type="button" onClick={() => setSentTo(null)} className="text-sm text-muted-foreground hover:text-foreground">
          {t.tryAgain}
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <p className="text-[11px] font-bold tracking-[0.2em] text-primary uppercase">{labels.eyebrow}</p>
        <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{t.subtitle}</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{labels.email}</FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    autoComplete="email"
                    placeholder={labels.emailPlaceholder}
                    disabled={isSubmitting}
                    className="h-11 rounded-xl"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button
            type="submit"
            size="lg"
            className="h-12 w-full rounded-full text-[15px] font-bold shadow-lg shadow-primary/20"
            disabled={isSubmitting}
          >
            {isSubmitting && <Spinner />}
            {t.submit}
          </Button>
        </form>
      </Form>
      <Link href="/login" className="inline-flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" />
        {t.back}
      </Link>
    </div>
  );
}
