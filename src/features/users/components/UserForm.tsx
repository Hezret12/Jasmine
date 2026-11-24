"use client";

import { useMemo } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { FormActions } from "@/components/shared/FormActions";
import { FormSection } from "@/components/shared/FormSection";
import { PasswordInput } from "@/components/shared/PasswordInput";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { roleOptions, staffRoleOptions, statusOptions } from "@/features/users/constants";
import { createUserFormSchema, type UserFormValues } from "@/features/users/schemas";

const EMPTY_VALUES: Partial<UserFormValues> = {
  name: "",
  username: "",
  role: "editor",
  email: "",
  status: "active",
  password: "",
  confirmPassword: "",
};

interface UserFormProps {
  mode: "create" | "edit";
  defaultValues?: Partial<UserFormValues>;
  /** Called with validated values. Throwing keeps the form open; the caller shows the error toast. */
  onSubmit: (values: UserFormValues) => Promise<void>;
  onCancel: () => void;
}

/** Presentation + validation only. Persisting data is the caller's job (see UserCreateView / UserEditView). */
export function UserForm({ mode, defaultValues, onSubmit, onCancel }: UserFormProps) {
  const { t } = useAdminI18n();
  const u = t.users;
  const f = u.form;
  const schema = useMemo(() => createUserFormSchema(mode, u.validation), [mode, u.validation]);
  const form = useForm<UserFormValues>({
    resolver: zodResolver(schema),
    defaultValues: { ...EMPTY_VALUES, ...defaultValues },
    // Fields are checked when Save is clicked, not while typing.
    mode: "onSubmit",
    reValidateMode: "onSubmit",
  });

  const { isSubmitting, isDirty } = form.formState;
  const role = useWatch({ control: form.control, name: "role" });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate className="grid gap-6">
        <FormSection title={f.personalTitle} description={f.personalText}>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{f.name}</FormLabel>
                  <FormControl>
                    <Input autoComplete="off" placeholder={f.namePlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel optional={role === "customer"}>{f.username}</FormLabel>
                  <FormControl>
                    <Input autoComplete="off" autoCapitalize="none" spellCheck={false} placeholder={f.usernamePlaceholder} {...field} />
                  </FormControl>
                  <FormDescription>{f.usernameHint}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{f.email}</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" placeholder={f.emailPlaceholder} {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </FormSection>

        <FormSection title={f.accessTitle} description={f.accessText}>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="role"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{f.role}</FormLabel>
                  <Select value={field.value ?? ""} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger onBlur={field.onBlur}>
                        <SelectValue placeholder={f.rolePlaceholder} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {(mode === "create" ? staffRoleOptions(u) : roleOptions(u)).map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>{field.value ? u.roleDescriptions[field.value] : f.roleHint}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{f.status}</FormLabel>
                  <Select value={field.value ?? ""} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger onBlur={field.onBlur}>
                        <SelectValue placeholder={f.statusPlaceholder} />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {statusOptions(u).map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>{f.statusHint}</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </FormSection>

        <FormSection
          title={mode === "create" ? f.passwordTitleCreate : f.passwordTitleEdit}
          description={mode === "create" ? f.passwordTextCreate : f.passwordTextEdit}
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel optional={mode === "edit"}>{mode === "create" ? f.password : f.newPassword}</FormLabel>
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
                  <FormLabel optional={mode === "edit"}>{f.confirmPassword}</FormLabel>
                  <FormControl>
                    <PasswordInput autoComplete="new-password" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </FormSection>

        <FormActions>
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting}>
            {t.shell.actions.cancel}
          </Button>
          <Button type="submit" disabled={isSubmitting || (mode === "edit" && !isDirty)}>
            {isSubmitting && <Spinner />}
            {mode === "create" ? f.submitCreate : t.shell.actions.save}
          </Button>
        </FormActions>
      </form>
    </Form>
  );
}
