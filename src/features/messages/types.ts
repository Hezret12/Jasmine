import type { Locale } from "@/i18n/config";

export const MESSAGE_STATUSES = ["new", "read", "archived"] as const;
export type MessageStatus = (typeof MESSAGE_STATUSES)[number];

/** A message sent with the contact form on the site. */
export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  message: string;
  /** Language of the page it was sent from. */
  locale: Locale;
  status: MessageStatus;
  createdAt: string;
}

export type MessageFilters = { status: MessageStatus | "all" };
