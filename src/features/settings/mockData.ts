import type { GeneralSettingsValues, NotificationSettingsValues, ProfileSettingsValues } from "@/features/settings/schemas";

export const mockGeneralSettings: GeneralSettingsValues = {
  workspaceName: "Jasmine Goods Co.",
  workspaceSlug: "jasmine-goods",
  supportEmail: "support@jasmine.example.com",
  timezone: "America/Los_Angeles",
  currency: "USD",
};

export const mockProfileSettings: ProfileSettingsValues = {
  firstName: "Olivia",
  lastName: "Bennett",
  email: "olivia@jasmine.example.com",
  jobTitle: "Head of Operations",
  bio: "Keeping orders moving and customers happy since 2021.",
};

export const mockNotificationSettings: NotificationSettingsValues = {
  newOrders: true,
  lowStock: true,
  weeklyReport: true,
  newTeamMembers: false,
  productUpdates: false,
  securityAlerts: true,
};

export const TIMEZONE_OPTIONS = [
  { value: "America/Los_Angeles", label: "Pacific Time (US & Canada)" },
  { value: "America/New_York", label: "Eastern Time (US & Canada)" },
  { value: "Europe/London", label: "London (GMT)" },
  { value: "Europe/Berlin", label: "Central European Time" },
  { value: "Asia/Singapore", label: "Singapore" },
  { value: "Australia/Sydney", label: "Sydney" },
];

export const CURRENCY_OPTIONS = [
  { value: "USD", label: "US Dollar (USD)" },
  { value: "EUR", label: "Euro (EUR)" },
  { value: "GBP", label: "British Pound (GBP)" },
  { value: "CAD", label: "Canadian Dollar (CAD)" },
  { value: "AUD", label: "Australian Dollar (AUD)" },
];

export const mockSessions = [
  { id: "ses_1", device: "Chrome on macOS", location: "San Francisco, US", lastActive: "Active now", current: true },
  { id: "ses_2", device: "Safari on iPhone", location: "San Francisco, US", lastActive: "2 hours ago", current: false },
  { id: "ses_3", device: "Firefox on Windows", location: "Austin, US", lastActive: "3 days ago", current: false },
];

export const mockBilling = {
  plan: { name: "Growth", price: 149, interval: "month", renewsOn: "2026-10-15T00:00:00Z" },
  usage: [
    { label: "Team seats", used: 14, limit: 20 },
    { label: "Products", used: 1294, limit: 2500 },
    { label: "API requests", used: 812_000, limit: 1_000_000 },
  ],
  paymentMethod: { brand: "Visa", last4: "4242", expiry: "08/28" },
  invoices: [
    { id: "INV-2026-009", date: "2026-09-15T00:00:00Z", amount: 149, status: "paid" as const },
    { id: "INV-2026-008", date: "2026-08-15T00:00:00Z", amount: 149, status: "paid" as const },
    { id: "INV-2026-007", date: "2026-07-15T00:00:00Z", amount: 149, status: "paid" as const },
    { id: "INV-2026-006", date: "2026-06-15T00:00:00Z", amount: 99, status: "paid" as const },
  ],
};
