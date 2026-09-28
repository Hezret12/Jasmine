"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowLeftIcon, MailCheckIcon } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { authApi } from "@/features/auth/api";
import { forgotPasswordSchema, type ForgotPasswordValues } from "@/features/auth/schemas";

export function ForgotPasswordForm() {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const form = useForm<ForgotPasswordValues>({
    resolver: zodResolver(forgotPasswordSchema),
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
          <h1 className="text-h2">Check your email</h1>
          <p className="text-sm text-muted-foreground">
            If an account exists for <span className="font-medium text-foreground">{sentTo}</span>, you&apos;ll receive a
            link to reset your password in a few minutes.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href="/login">
            <ArrowLeftIcon />
            Back to sign in
          </Link>
        </Button>
        <button type="button" onClick={() => setSentTo(null)} className="text-sm text-muted-foreground hover:text-foreground">
          Didn&apos;t get it? Try another email
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-6">
      <div className="grid gap-2">
        <h1 className="text-h2">Forgot password?</h1>
        <p className="text-sm text-muted-foreground">Enter your email and we&apos;ll send you a reset link.</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-5">
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Email</FormLabel>
                <FormControl>
                  <Input type="email" autoComplete="email" placeholder="you@company.com" disabled={isSubmitting} {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Spinner />}
            Send reset link
          </Button>
        </form>
      </Form>
      <Link href="/login" className="inline-flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeftIcon className="size-4" />
        Back to sign in
      </Link>
    </div>
  );
}
