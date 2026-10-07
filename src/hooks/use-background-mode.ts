"use client";

import { useCallback, useSyncExternalStore } from "react";

import { BACKGROUND_STORAGE_KEY, GLASS_CLASS, type BackgroundMode } from "@/lib/theme";

const EVENT = "background-mode-change";

function readMode(): BackgroundMode {
  return document.documentElement.classList.contains(GLASS_CLASS) ? "glass" : "color";
}

function applyMode(mode: BackgroundMode) {
  document.documentElement.classList.toggle(GLASS_CLASS, mode === "glass");
  try {
    localStorage.setItem(BACKGROUND_STORAGE_KEY, mode);
  } catch {
    // Storage unavailable — the mode still applies for this page view.
  }
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
}

/** Public-site background mode, backed by the `bg-glass` class on <html>. */
export function useBackgroundMode() {
  const mode = useSyncExternalStore(subscribe, readMode, () => "glass" as BackgroundMode);
  const toggleMode = useCallback(() => applyMode(readMode() === "glass" ? "color" : "glass"), []);

  return { mode, toggleMode };
}
