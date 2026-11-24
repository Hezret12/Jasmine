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
import { homeForRole, safeNextPath } from "@/lib/auth-routes";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { createLoginSchema, type LoginValues } from "@/features/auth/schemas";

interface LoginFormProps {
  labels: Dictionary["auth"];
  locale: Locale;
  /** Page to return to after signing in (`?next=`), already checked to be on this site. */
  next: string | null;
}

/** Maps Better Auth's error to a message in the visitor's language. */
function errorMessage(error: { status?: number }, t: Dictionary["auth"]["login"]) {
  if (error.status === 401) return t.errorInvalid;
  if (error.status === 403) return t.errorBanned;
  if (error.status === 429) return t.errorTooMany;
  return t.errorGeneric;
}

/**
 * One sign-in form for everyone: customers use their email, staff their email or
 * username. Afterwards staff go to the admin and customers to their account page.
 */
export function LoginForm({ labels, locale, next }: LoginFormProps) {
  const t = labels.login;
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const schema = useMemo(() => createLoginSchema(labels.errors), [labels.errors]);

  const form = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { identifier: "", password: "", remember: true },
  });
  const { isSubmitting } = form.formState;

  const onSubmit = async ({ identifier, password, remember }: LoginValues) => {
    setFormError(null);
    const { data, error } = identifier.includes("@")
      ? await authClient.signIn.email({ email: identifier, password, rememberMe: remember })
      : await authClient.signIn.username({ username: identifier, password, rememberMe: remember });

    if (error || !data) {
      setFormError(errorMessage(error ?? {}, t));
      form.setFocus("password");
      return;
    }

    const home = homeForRole((data.user as { role?: string | null }).role, locale);
    const requested = safeNextPath(next);
    // A customer is never sent into the admin, whatever `next` says.
    const target = requested && (home.startsWith("/admin") || !requested.startsWith("/admin")) ? requested : home;
    setRedirecting(true);
    toast.success(t.welcome, { description: t.redirecting });
    router.replace(target);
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
            name="identifier"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{labels.identifier}</FormLabel>
                <FormControl>
                  <Input
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    placeholder={labels.identifierPlaceholder}
                    disabled={busy}
                    className="h-11 rounded-xl"
                    {...field}
                  />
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
                  <PasswordInput autoComplete="current-password" placeholder="••••••••" disabled={busy} className="h-11 rounded-xl" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="remember"
            render={({ field }) => (
              <FormItem className="flex items-center gap-2.5">
                <FormControl>
                  <Checkbox checked={field.value} onCheckedChange={(checked) => field.onChange(checked === true)} disabled={busy} />
                </FormControl>
                <FormLabel className="font-normal">{t.remember}</FormLabel>
              </FormItem>
            )}
          />
          <Button
            type="submit"
            size="lg"
            className="h-12 w-full rounded-full text-[15px] font-bold shadow-lg shadow-primary/20"
            disabled={busy}
          >
            {busy && <Spinner />}
            {busy ? t.submitting : t.submit}
          </Button>
        </form>
      </Form>

      <div className="grid gap-2 border-t border-border pt-5 text-center text-sm text-muted-foreground">
        <p>
          {t.noAccount}{" "}
          <Link href={`/register?lang=${locale}`} className="font-semibold text-primary hover:underline">
            {t.register}
          </Link>
        </p>
        <p className="text-xs">{t.forgot}</p>
      </div>
    </div>
  );
}
