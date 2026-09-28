"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { LaptopIcon, ShieldCheckIcon, SmartphoneIcon } from "lucide-react";

import { simulateLatency } from "@/lib/mock";
import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
import { FormSection } from "@/components/shared/FormSection";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { settingsApi } from "@/features/settings/api";
import { mockSessions } from "@/features/settings/mockData";
import { changePasswordSchema, type ChangePasswordValues } from "@/features/settings/schemas";

function ChangePasswordForm() {
  const form = useForm<ChangePasswordValues>({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: "", newPassword: "", confirmPassword: "" },
  });
  const { isSubmitting } = form.formState;

  const onSubmit = async (values: ChangePasswordValues) => {
    await settingsApi.save("password", values);
    form.reset();
    toast.success("Password updated", { description: "Use your new password next time you sign in." });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FormSection
          title="Password"
          description="Use at least 8 characters, including an uppercase letter and a number."
          footer={
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting && <Spinner />}
              Update password
            </Button>
          }
        >
          <FormField
            control={form.control}
            name="currentPassword"
            render={({ field }) => (
              <FormItem className="sm:max-w-sm">
                <FormLabel>Current password</FormLabel>
                <FormControl>
                  <PasswordInput autoComplete="current-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="newPassword"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>New password</FormLabel>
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
                  <FormLabel>Confirm new password</FormLabel>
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

export function SecuritySettings() {
  const [twoFactor, setTwoFactor] = useState(true);
  const [sessions, setSessions] = useState(mockSessions);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const revoke = async (id: string) => {
    await simulateLatency(400);
    setSessions((items) => items.filter((session) => session.id !== id));
    toast.success("Session revoked", { description: "That device has been signed out." });
  };

  return (
    <div className="grid gap-6">
      <ChangePasswordForm />

      <Card>
        <CardContent className="flex items-start justify-between gap-6">
          <div className="flex gap-4">
            <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-success/12 text-success">
              <ShieldCheckIcon className="size-5" />
            </span>
            <div className="grid gap-1">
              <p className="flex items-center gap-2 font-medium">
                Two-factor authentication
                <Badge variant={twoFactor ? "success" : "neutral"}>{twoFactor ? "On" : "Off"}</Badge>
              </p>
              <p className="text-sm text-muted-foreground">Require a code from your authenticator app when signing in.</p>
            </div>
          </div>
          <Switch
            checked={twoFactor}
            aria-label="Two-factor authentication"
            onCheckedChange={(checked) => {
              setTwoFactor(checked);
              toast.success(checked ? "Two-factor authentication enabled" : "Two-factor authentication disabled");
            }}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="border-b">
          <CardTitle>Active sessions</CardTitle>
          <CardDescription>Devices currently signed in to your account.</CardDescription>
        </CardHeader>
        <ul className="divide-y">
          {sessions.map((session) => {
            const Icon = session.device.includes("iPhone") ? SmartphoneIcon : LaptopIcon;
            return (
              <li key={session.id} className="flex items-center gap-4 px-5 py-4 sm:px-6">
                <Icon className="size-5 shrink-0 text-muted-foreground" />
                <div className="grid min-w-0 flex-1 gap-0.5">
                  <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                    {session.device}
                    {session.current && <Badge variant="brand">This device</Badge>}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {session.location} · {session.lastActive}
                  </p>
                </div>
                {!session.current && (
                  <Button variant="outline" size="sm" onClick={() => revoke(session.id)}>
                    Revoke
                  </Button>
                )}
              </li>
            );
          })}
        </ul>
      </Card>

      <Card className="border-destructive/30">
        <CardHeader>
          <CardTitle className="text-destructive">Danger zone</CardTitle>
          <CardDescription>Permanently delete this workspace, including all products, orders and customer data.</CardDescription>
        </CardHeader>
        <CardContent className="pt-4">
          <Button variant="destructive" onClick={() => setConfirmDelete(true)}>
            Delete workspace
          </Button>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={confirmDelete}
        onOpenChange={setConfirmDelete}
        variant="destructive"
        title="Delete this workspace?"
        description="All data will be permanently removed after 30 days. This can't be undone."
        confirmLabel="Delete workspace"
        onConfirm={async () => {
          await simulateLatency(800);
          toast.info("Deletion scheduled (demo)", { description: "Nothing was actually deleted — this is a UI preview." });
        }}
      />
    </div>
  );
}
