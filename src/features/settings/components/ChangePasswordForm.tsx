"use client";

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { z } from "zod";

import { authClient } from "@/lib/auth-client";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { FormSection } from "@/components/shared/FormSection";
import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";

const createSchema = (m: AdminDictionary["settings"]["validation"]) =>
  z
    .object({
      currentPassword: z.string().min(1, m.current),
      newPassword: z.string().min(10, m.short).max(128, m.long).regex(/[A-Za-z]/, m.letter).regex(/\d/, m.number),
      confirmPassword: z.string().min(1, m.repeat),
    })
    .refine((values) => values.newPassword === values.confirmPassword, { message: m.mismatch, path: ["confirmPassword"] })
    .refine((values) => values.newPassword !== values.currentPassword, { message: m.same, path: ["newPassword"] });

type Values = z.infer<ReturnType<typeof createSchema>>;

/** Changes the signed-in user's password and signs out their other devices. */
export function ChangePasswordForm() {
  const { t } = useAdminI18n();
  const p = t.settings.password;
  const schema = useMemo(() => createSchema(t.settings.validation), [t.settings.validation]);
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { isSubmitting } = form.formState;

  const onSubmit = async ({ currentPassword, newPassword }: Values) => {
    const { error } = await authClient.changePassword({ currentPassword, newPassword, revokeOtherSessions: true });
    if (error) {
      if (error.status === 400 || error.status === 401) {
        form.setError("currentPassword", { message: p.wrongCurrent });
      } else {
        toast.error(p.failed, { description: error.message ?? t.shell.toasts.tryAgain });
      }
      return;
    }
    form.reset();
    toast.success(p.changed, { description: p.changedText });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FormSection
          title={p.title}
          description={p.text}
          footer={
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Spinner />}
              {p.submit}
            </Button>
          }
        >
          {/* One two-column grid for all three fields, so they share one width; the
              current password sits alone in the first column of its row. */}
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="currentPassword"
              render={({ field }) => (
                <FormItem className="sm:col-start-1">
                  <FormLabel>{p.current}</FormLabel>
                  <FormControl>
                    <PasswordInput autoComplete="current-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div aria-hidden className="hidden sm:block" />
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{p.new}</FormLabel>
                  <FormControl>
                    <PasswordInput autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="confirmPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{p.repeat}</FormLabel>
                  <FormControl>
                    <PasswordInput autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </FormSection>
      </form>
    </Form>
  );
}
