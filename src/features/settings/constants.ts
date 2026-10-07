export const SETTINGS_TAB_VALUES = ["general", "profile", "security"] as const;
export type SettingsTab = (typeof SETTINGS_TAB_VALUES)[number];

export function parseSettingsTab(value: string | undefined): SettingsTab {
  return SETTINGS_TAB_VALUES.find((tab) => tab === value) ?? "general";
}
