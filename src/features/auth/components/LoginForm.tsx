"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AlertCircleIcon, InfoIcon } from "lucide-react";

import type { Dictionary } from "@/i18n";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { AuthError, authApi } from "@/features/auth/api";
import { DEMO_ACCOUNTS, type AccountRole } from "@/features/auth/mockData";
import { createLoginSchema, type LoginValues } from "@/features/auth/schemas";

interface LoginFormProps {
  labels: Dictionary["auth"];
  /** Contacts page in the visitor's language. */
  contactHref: string;
  /** Website home in the visitor's language — where regular users land after signing in. */
  homeHref: string;
}

export function LoginForm({ labels, contactHref, homeHref }: LoginFormProps) {
  const t = labels.login;
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  const schema = useMemo(() => createLoginSchema(labels.errors), [labels.errors]);

  const form = useForm<LoginValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: true },
  });
  const { isSubmitting } = form.formState;

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      const { role } = await authApi.login(values);
      setRedirecting(true);
      toast.success(t.welcome, { description: t.redirecting });
      router.push(role === "admin" ? "/admin/dashboard" : homeHref);
    } catch (error) {
      setFormError(error instanceof AuthError ? t.errorInvalid : t.errorGeneric);
      form.setFocus("password");
    }
  };

  const fillDemo = (role: AccountRole) => {
    const account = DEMO_ACCOUNTS.find((demo) => demo.role === role)!;
    form.setValue("email", account.email, { shouldValidate: true });
    form.setValue("password", account.password, { shouldValidate: true });
    setFormError(null);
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
        <Alert variant="destructive" className="rounded-xl">
          <AlertCircleIcon />
          <AlertTitle>{t.errorTitle}</AlertTitle>
          <AlertDescription>{formError}</AlertDescription>
        </Alert>
      )}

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
                <div className="flex items-center justify-between gap-3">
                  <FormLabel>{t.password}</FormLabel>
                  <Link href="/forgot-password" className="text-sm font-medium text-primary hover:underline">
                    {t.forgot}
                  </Link>
                </div>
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

      <Alert variant="info" className="rounded-xl">
        <InfoIcon />
        <AlertTitle>{t.demoTitle}</AlertTitle>
        <AlertDescription className="grid gap-2">
          <ul className="grid w-full gap-1.5">
            {DEMO_ACCOUNTS.map((account) => (
              <li key={account.role} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-0.5">
                <span className="min-w-0">
                  <span className="font-semibold text-foreground">{account.role === "admin" ? t.demoAdmin : t.demoUser}</span>
                  {" · "}
                  <span className="font-mono text-foreground">{account.email}</span>
                </span>
                <Button type="button" variant="link" size="sm" className="h-auto p-0" onClick={() => fillDemo(account.role)}>
                  {t.demoFill}
                </Button>
              </li>
            ))}
          </ul>
          <p>
            {t.demoPassword}: <span className="font-mono text-foreground">{DEMO_ACCOUNTS[0].password}</span>. {t.demoOther}
          </p>
        </AlertDescription>
      </Alert>

      <p className="border-t border-border pt-5 text-center text-sm text-muted-foreground">
        {t.needAccess}{" "}
        <Link href={contactHref} className="font-semibold text-primary hover:underline">
          {t.contact}
        </Link>
      </p>
    </div>
  );
}
