"use client";

import { createContext, useContext } from "react";

import { uiMessages, type UiMessages } from "@/i18n/ui";

const UiStringsContext = createContext<UiMessages>(uiMessages.en);

/** Gives the low-level UI components (password field, form labels, error states…) their language. */
export function UiStringsProvider({ strings, children }: { strings: UiMessages; children: React.ReactNode }) {
  return <UiStringsContext.Provider value={strings}>{children}</UiStringsContext.Provider>;
}

/** English unless a `UiStringsProvider` above sets another language. */
export function useUiStrings() {
  return useContext(UiStringsContext);
}
