"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AlertCircleIcon } from "lucide-react";

import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { authClient } from "@/lib/auth-client";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { createRegisterSchema, type RegisterValues } from "@/features/auth/schemas";

const EMPTY: RegisterValues = { name: "", email: "", password: "", confirmPassword: "" };

function errorMessage(error: { status?: number; code?: string }, t: Dictionary["auth"]["register"]) {
  if (error.code?.includes("ALREADY_EXISTS")) return t.errorExists;
  if (error.status === 429) return t.errorTooMany;
  return t.errorGeneric;
}

/** Visitor sign-up. The account always gets the `customer` role (the server decides, not this form). */
export function RegisterForm({ labels, locale }: { labels: Dictionary["auth"]; locale: Locale }) {
  const t = labels.register;
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const schema = useMemo(() => createRegisterSchema(labels.errors), [labels.errors]);
  const form = useForm<RegisterValues>({ resolver: zodResolver(schema), defaultValues: EMPTY, mode: "onTouched" });
  const { isSubmitting } = form.formState;

  const onSubmit = async ({ name, email, password }: RegisterValues) => {
    setFormError(null);
    const { error } = await authClient.signUp.email({ name, email, password });
    if (error) {
      setFormError(errorMessage(error, t));
      return;
    }
    setRedirecting(true);
    toast.success(t.welcome);
    router.replace(`/${locale}/account`);
    router.refresh();
  };

  const busy = isSubmitting || redirecting;

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <p className="text-[11px] font-bold tracking-[0.2em] text-primary uppercase">{labels.eyebrow}</p>
        <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{t.subtitle}</p>
      </div>

      {formError && (
        <Alert variant="destructive" className="rounded-xl" role="alert">
          <AlertCircleIcon />
          <AlertTitle>{t.errorTitle}</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-5">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{labels.name}</FormLabel>
                <FormControl>
                  <Input autoComplete="name" disabled={busy} className="h-11 rounded-xl" {...field} />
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
                <FormLabel>{labels.email}</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder={labels.emailPlaceholder} disabled={busy} className="h-11 rounded-xl" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{labels.password}</FormLabel>
                <FormControl>
                  <PasswordInput autoComplete="new-password" disabled={busy} className="h-11 rounded-xl" {...field} />
                </FormControl>
                <FormDescription>{t.passwordHint}</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t.confirmPassword}</FormLabel>
                <FormControl>
                  <PasswordInput autoComplete="new-password" disabled={busy} className="h-11 rounded-xl" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="lg" className="h-12 w-full rounded-full text-[15px] font-bold shadow-lg shadow-primary/20" disabled={busy}>
            {busy && <Spinner />}
            {busy ? t.submitting : t.submit}
          </Button>
        </form>
      </Form>

      <p className="border-t border-border pt-5 text-center text-sm text-muted-foreground">
        {t.haveAccount}{" "}
        <Link href={`/login?lang=${locale}`} className="font-semibold text-primary hover:underline">
          {t.signIn}
        </Link>
      </p>
    </div>
  );
}
