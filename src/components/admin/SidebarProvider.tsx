"use client";

import { createContext, useContext, useMemo, useState } from "react";

import { STORAGE_KEYS } from "@/lib/constants";
import { useLocalStorage } from "@/hooks/use-local-storage";
import { useMediaQuery } from "@/hooks/use-media-query";

interface SidebarContextValue {
  /** Desktop/tablet rail state. */
  collapsed: boolean;
  toggleCollapsed: () => void;
  /** Mobile drawer state. */
  mobileOpen: boolean;
  setMobileOpen: (open: boolean) => void;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

/**
 * Sidebar behaviour:
 *  - Desktop (≥1024px): expanded by default, can be collapsed to an icon rail.
 *  - Tablet (768–1023px): collapsed rail by default, can be expanded.
 *  - Mobile (<768px): hidden, opens as a drawer from the header menu button.
 * An explicit user choice is remembered in localStorage.
 */
export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const isDesktop = useMediaQuery("(min-width: 1024px)", true);
  const [storedPreference, setStoredPreference] = useLocalStorage(STORAGE_KEYS.sidebarCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  const collapsed = storedPreference === null ? !isDesktop : storedPreference === "true";

  const value = useMemo<SidebarContextValue>(
    () => ({
      collapsed,
      toggleCollapsed: () => setStoredPreference(String(!collapsed)),
      mobileOpen,
      setMobileOpen,
    }),
    [collapsed, mobileOpen, setStoredPreference],
  );

  return <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>;
}

export function useSidebar() {
  const context = useContext(SidebarContext);
  if (!context) throw new Error("useSidebar must be used within <SidebarProvider>");
  return context;
}
