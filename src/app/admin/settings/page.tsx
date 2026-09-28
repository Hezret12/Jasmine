import type { Metadata } from "next";

import { parseSettingsTab } from "@/features/settings/constants";
import { SettingsView } from "@/features/settings/components/SettingsView";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab } = await searchParams;
  return <SettingsView tab={parseSettingsTab(tab)} />;
}
