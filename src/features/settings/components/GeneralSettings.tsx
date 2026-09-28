"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { CheckIcon, MonitorIcon, MoonIcon, SunIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useTheme } from "@/hooks/use-theme";
import type { Theme } from "@/lib/theme";
import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Spinner } from "@/components/ui/spinner";
import { settingsApi } from "@/features/settings/api";
import { CURRENCY_OPTIONS, TIMEZONE_OPTIONS, mockGeneralSettings } from "@/features/settings/mockData";
import { generalSettingsSchema, type GeneralSettingsValues } from "@/features/settings/schemas";

function AppearanceCard() {
  const { theme, setTheme } = useTheme();

  const options: { value: Theme; label: string; icon: React.ElementType; preview: string }[] = [
    { value: "light", label: "Light", icon: SunIcon, preview: "bg-white border-neutral-200" },
    { value: "dark", label: "Dark", icon: MoonIcon, preview: "bg-neutral-900 border-neutral-700" },
  ];

  return (
    <FormSection title="Appearance" description="Choose how the admin looks to you. Saved on this device.">
      <div className="grid grid-cols-2 gap-3 sm:max-w-md">
        {options.map((option) => {
          const Icon = option.icon;
          const active = theme === option.value;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={active}
              onClick={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                setTheme(option.value, { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
              }}
              className={cn(
                "grid gap-2 rounded-lg border p-2 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-[3px] focus-visible:ring-ring/40",
                active && "border-primary ring-1 ring-primary",
              )}
            >
              {/* Mini window preview — fixed colours on purpose, it illustrates each theme. */}
              <span className={cn("grid h-16 grid-cols-[28%_1fr] gap-1.5 overflow-hidden rounded-md border p-1.5", option.preview)}>
                <span className={cn("rounded-sm", option.value === "dark" ? "bg-neutral-800" : "bg-neutral-100")} />
                <span className="grid content-start gap-1">
                  <span className={cn("h-2 w-3/4 rounded-sm", option.value === "dark" ? "bg-neutral-700" : "bg-neutral-200")} />
                  <span className="h-2 w-1/2 rounded-sm bg-primary/70" />
                </span>
              </span>
              <span className="flex items-center justify-between px-1 text-sm font-medium">
                <span className="flex items-center gap-2">
                  <Icon className="size-4 text-muted-foreground" />
                  {option.label}
                </span>
                {active && <CheckIcon className="size-4 text-primary" />}
              </span>
            </button>
          );
        })}
      </div>
      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <MonitorIcon className="size-3.5" />
        Defaults to your system preference until you pick one.
      </p>
    </FormSection>
  );
}

export function GeneralSettings() {
  const form = useForm<GeneralSettingsValues>({
    resolver: zodResolver(generalSettingsSchema),
    defaultValues: mockGeneralSettings,
  });
  const { isSubmitting, isDirty } = form.formState;

  const onSubmit = async (values: GeneralSettingsValues) => {
    await settingsApi.save("general", values);
    form.reset(values);
    toast.success("Workspace settings saved");
  };

  return (
    <div className="grid gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FormSection
            title="Workspace"
            description="General information about your store and workspace."
            footer={
              <>
                <Button type="button" variant="ghost" disabled={!isDirty || isSubmitting} onClick={() => form.reset()}>
                  Discard
                </Button>
                <Button type="submit" disabled={!isDirty || isSubmitting}>
                  {isSubmitting && <Spinner />}
                  Save changes
                </Button>
              </>
            }
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="workspaceName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workspace name</FormLabel>
                    <FormControl>
                      <Input {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="workspaceSlug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Workspace URL</FormLabel>
                    <div className="flex">
                      <span className="inline-flex items-center rounded-l-md border border-r-0 bg-muted px-3 text-sm text-muted-foreground">
                        jasmine.app/
                      </span>
                      <FormControl>
                        <Input className="rounded-l-none" {...field} />
                      </FormControl>
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="supportEmail"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Support email</FormLabel>
                    <FormControl>
                      <Input type="email" {...field} />
                    </FormControl>
                    <FormDescription>Shown to customers on receipts.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="timezone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Time zone</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a time zone" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {TIMEZONE_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="currency"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Store currency</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a currency" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {CURRENCY_OPTIONS.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </FormSection>
        </form>
      </Form>

      <AppearanceCard />
    </div>
  );
}
