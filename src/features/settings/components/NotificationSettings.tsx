"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import { FormSection } from "@/components/shared/FormSection";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Spinner } from "@/components/ui/spinner";
import { Switch } from "@/components/ui/switch";
import { settingsApi } from "@/features/settings/api";
import { mockNotificationSettings } from "@/features/settings/mockData";
import { notificationSettingsSchema, type NotificationSettingsValues } from "@/features/settings/schemas";

const GROUPS: { title: string; items: { name: keyof NotificationSettingsValues; label: string; description: string }[] }[] = [
  {
    title: "Store activity",
    items: [
      { name: "newOrders", label: "New orders", description: "Get notified every time a customer places an order." },
      { name: "lowStock", label: "Low stock alerts", description: "When a product falls below its low stock threshold." },
      { name: "weeklyReport", label: "Weekly performance report", description: "A summary of revenue, orders and top products every Monday." },
    ],
  },
  {
    title: "Workspace",
    items: [
      { name: "newTeamMembers", label: "Team changes", description: "When someone joins, leaves or changes role." },
      { name: "productUpdates", label: "Product updates", description: "New features and improvements to the admin." },
      { name: "securityAlerts", label: "Security alerts", description: "Sign-ins from new devices and password changes." },
    ],
  },
];

export function NotificationSettings() {
  const form = useForm<NotificationSettingsValues>({
    resolver: zodResolver(notificationSettingsSchema),
    defaultValues: mockNotificationSettings,
  });
  const { isSubmitting, isDirty } = form.formState;

  const onSubmit = async (values: NotificationSettingsValues) => {
    await settingsApi.save("notifications", values);
    form.reset(values);
    toast.success("Notification preferences saved");
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormSection
          title="Email notifications"
          description="Choose which updates you want to receive by email."
          contentClassName="gap-6"
          footer={
            <Button type="submit" disabled={!isDirty || isSubmitting}>
              {isSubmitting && <Spinner />}
              Save preferences
            </Button>
          }
        >
          {GROUPS.map((group) => (
            <fieldset key={group.title} className="grid gap-1">
              <legend className="mb-2 text-xs font-semibold tracking-wide text-muted-foreground uppercase">{group.title}</legend>
              <div className="divide-y rounded-lg border">
                {group.items.map((item) => (
                  <FormField
                    key={item.name}
                    control={form.control}
                    name={item.name}
                    render={({ field }) => (
                      <FormItem className="flex items-center justify-between gap-6 p-4">
                        <div className="grid gap-1">
                          <FormLabel>{item.label}</FormLabel>
                          <FormDescription className="text-sm">{item.description}</FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            disabled={item.name === "securityAlerts"}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                ))}
              </div>
            </fieldset>
          ))}
          <p className="text-xs text-muted-foreground">Security alerts can&apos;t be turned off.</p>
        </FormSection>
      </form>
    </Form>
  );
}
