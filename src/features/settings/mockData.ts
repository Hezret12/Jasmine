import type { GeneralSettingsValues, ProfileSettingsValues } from "@/features/settings/schemas";

export const mockGeneralSettings: GeneralSettingsValues = {
  workspaceName: "Mizemez Lezzet",
  workspaceSlug: "mizemez-lezzet",
  supportEmail: "info@mizemez.com",
  timezone: "Asia/Ashgabat",
};

export const mockProfileSettings: ProfileSettingsValues = {
  firstName: "Aýna",
  lastName: "Meredowa",
  email: "ayna.meredowa@mizemez.com",
  jobTitle: "Brand & Content Manager",
  bio: "Looks after the JASMÍN website: catalog, news and brand content.",
};

export const TIMEZONE_OPTIONS = [
  { value: "Asia/Ashgabat", label: "Ashgabat (GMT+5)" },
  { value: "America/Los_Angeles", label: "Pacific Time (US & Canada)" },
  { value: "America/New_York", label: "Eastern Time (US & Canada)" },
  { value: "Europe/London", label: "London (GMT)" },
  { value: "Europe/Berlin", label: "Central European Time" },
  { value: "Asia/Singapore", label: "Singapore" },
  { value: "Australia/Sydney", label: "Sydney" },
];

export const mockSessions = [
  { id: "ses_1", device: "Chrome on macOS", location: "Ashgabat, TM", lastActive: "Active now", current: true },
  { id: "ses_2", device: "Safari on iPhone", location: "Ashgabat, TM", lastActive: "2 hours ago", current: false },
  { id: "ses_3", device: "Firefox on Windows", location: "Mary, TM", lastActive: "3 days ago", current: false },
];
