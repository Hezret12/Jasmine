"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { AlertCircleIcon, InfoIcon } from "lucide-react";

import { PasswordInput } from "@/components/shared/PasswordInput";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authApi } from "@/features/auth/api";
import { DEMO_CREDENTIALS } from "@/features/auth/mockData";
import { loginSchema, type LoginValues } from "@/features/auth/schemas";

export function LoginForm() {
  const router = useRouter();
  const [formError, setFormError] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });
  const { isSubmitting } = form.formState;

  const onSubmit = async (values: LoginValues) => {
    setFormError(null);
    try {
      await authApi.login(values);
      setRedirecting(true);
      toast.success("Welcome back!", { description: "Redirecting to your dashboard…" });
      router.push("/admin/dashboard");
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "Something went wrong. Please try again.");
      form.setFocus("password");
    }
  };

  const fillDemo = () => {
    form.setValue("email", DEMO_CREDENTIALS.email, { shouldValidate: true });
    form.setValue("password", DEMO_CREDENTIALS.password, { shouldValidate: true });
    setFormError(null);
  };

  const busy = isSubmitting || redirecting;

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <h1 className="text-h2">Sign in</h1>
        <p className="text-sm text-muted-foreground">Welcome back. Enter your details to access your workspace.</p>
      </div>

      {formError && (
        <Alert variant="destructive">
          <AlertCircleIcon />
          <AlertTitle>Couldn&apos;t sign you in</AlertTitle>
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
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder="you@company.com" disabled={busy} {...field} />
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
                <div className="flex items-center justify-between">
                  <FormLabel>Password</FormLabel>
                  <Link href="/forgot-password" className="text-sm font-medium text-primary hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <FormControl>
                  <PasswordInput autoComplete="current-password" placeholder="••••••••" disabled={busy} {...field} />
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
                <FormLabel className="font-normal">Remember me for 30 days</FormLabel>
              </FormItem>
            )}
          />
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy && <Spinner />}
            {busy ? "Signing in…" : "Sign in"}
          </Button>
        </form>
      </Form>

      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>Demo mode</AlertTitle>
        <AlertDescription>
          <p>
            Use <span className="font-mono text-foreground">{DEMO_CREDENTIALS.email}</span> /{" "}
            <span className="font-mono text-foreground">{DEMO_CREDENTIALS.password}</span>. Any other combination shows the error state.
          </p>
          <Button type="button" variant="link" size="sm" className="h-auto" onClick={fillDemo}>
            Fill demo credentials
          </Button>
        </AlertDescription>
      </Alert>

      <p className="text-center text-sm text-muted-foreground">
        Don&apos;t have an account?{" "}
        <Link href="/ru/contacts" className="font-medium text-primary hover:underline">
          Talk to sales
        </Link>
      </p>
    </div>
  );
}
