"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { UploadIcon } from "lucide-react";

import { FormSection } from "@/components/shared/FormSection";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { Textarea } from "@/components/ui/textarea";
import { settingsApi } from "@/features/settings/api";
import { mockProfileSettings } from "@/features/settings/mockData";
import { profileSettingsSchema, type ProfileSettingsValues } from "@/features/settings/schemas";

export function ProfileSettings() {
  const form = useForm<ProfileSettingsValues>({
    resolver: zodResolver(profileSettingsSchema),
    defaultValues: mockProfileSettings,
  });
  const { isSubmitting, isDirty } = form.formState;

  const onSubmit = async (values: ProfileSettingsValues) => {
    await settingsApi.save("profile", values);
    form.reset(values);
    toast.success("Profile updated");
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
        <FormSection
          title="Profile"
          description="This information is visible to other members of your workspace."
          footer={
            <>
              <Button type="button" variant="ghost" disabled={!isDirty || isSubmitting} onClick={() => form.reset()}>
                Discard
              </Button>
              <Button type="submit" disabled={!isDirty || isSubmitting}>
                {isSubmitting && <Spinner />}
                Save profile
              </Button>
            </>
          }
        >
          <div className="flex items-center gap-4">
            <UserAvatar name={`${mockProfileSettings.firstName} ${mockProfileSettings.lastName}`} className="size-16 text-lg" />
            <div className="grid gap-1.5">
              <div className="flex gap-2">
                <Button type="button" variant="outline" size="sm" onClick={() => toast.info("Avatar upload is a UI preview")}>
                  <UploadIcon />
                  Upload photo
                </Button>
                <Button type="button" variant="ghost" size="sm" className="text-muted-foreground">
                  Remove
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">JPG or PNG, at least 256×256px.</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>First name</FormLabel>
                  <FormControl>
                    <Input autoComplete="given-name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Last name</FormLabel>
                  <FormControl>
                    <Input autoComplete="family-name" {...field} />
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
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input type="email" autoComplete="email" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="jobTitle"
              render={({ field }) => (
                <FormItem>
                  <FormLabel optional>Job title</FormLabel>
                  <FormControl>
                    <Input {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <FormField
            control={form.control}
            name="bio"
            render={({ field }) => (
              <FormItem>
                <FormLabel optional>Bio</FormLabel>
                <FormControl>
                  <Textarea rows={3} {...field} />
                </FormControl>
                <FormDescription>{field.value.length} / 280</FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />
        </FormSection>
      </form>
    </Form>
  );
}
