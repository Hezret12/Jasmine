export const APP_LOCALE = "en-US";
export const APP_CURRENCY = "TMT";
export const APP_TIMEZONE = "Asia/Ashgabat";

export const DEFAULT_PAGE_SIZE = 10;
export const PAGE_SIZE_OPTIONS = [10, 20, 50] as const;

export const SEARCH_DEBOUNCE_MS = 300;

/** Artificial latency applied to mock API calls so loading states are visible. */
export const MOCK_LATENCY_MS = 650;

export const STORAGE_KEYS = {
  sidebarCollapsed: "jasmine:sidebar-collapsed",
} as const;
