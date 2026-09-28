"use client";

import { usePathname, useRouter } from "next/navigation";
import { BellIcon, CreditCardIcon, LockIcon, SlidersHorizontalIcon, UserIcon } from "lucide-react";

import { PageHeader } from "@/components/admin/PageHeader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { SettingsTab } from "@/features/settings/constants";
import { BillingSettings } from "@/features/settings/components/BillingSettings";
import { GeneralSettings } from "@/features/settings/components/GeneralSettings";
import { NotificationSettings } from "@/features/settings/components/NotificationSettings";
import { ProfileSettings } from "@/features/settings/components/ProfileSettings";
import { SecuritySettings } from "@/features/settings/components/SecuritySettings";

const SETTINGS_TABS: { value: SettingsTab; label: string; icon: React.ElementType; content: React.ComponentType }[] = [
  { value: "general", label: "General", icon: SlidersHorizontalIcon, content: GeneralSettings },
  { value: "profile", label: "Profile", icon: UserIcon, content: ProfileSettings },
  { value: "notifications", label: "Notifications", icon: BellIcon, content: NotificationSettings },
  { value: "security", label: "Security", icon: LockIcon, content: SecuritySettings },
  { value: "billing", label: "Billing", icon: CreditCardIcon, content: BillingSettings },
];

export function SettingsView({ tab }: { tab: SettingsTab }) {
  const router = useRouter();
  const pathname = usePathname();

  return (
    <div className="grid gap-6">
      <PageHeader title="Settings" description="Manage your workspace, profile and preferences." />
      {/* The active tab lives in the URL (?tab=) so it can be linked to and survives reloads. */}
      <Tabs value={tab} onValueChange={(value) => router.replace(`${pathname}?tab=${value}`, { scroll: false })} className="gap-6">
        <TabsList variant="underline">
          {SETTINGS_TABS.map(({ value, label, icon: Icon }) => (
            <TabsTrigger key={value} value={value}>
              <Icon />
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        {SETTINGS_TABS.map(({ value, content: Content }) => (
          <TabsContent key={value} value={value} className="max-w-4xl">
            <Content />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
