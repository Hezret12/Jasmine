"use client";

/**
 * Who is signed in, for the public header's account link only. A plain fetch of
 * Better Auth's session endpoint instead of the auth client: the client library
 * (and the validation code it brings) would otherwise ship with every public page.
 * Read once per page load, after the page is idle, so it never delays rendering.
 * Not a security check: every protected page and action verifies the session itself.
 */
import { useSyncExternalStore } from "react";

export interface SessionHint {
  role: string | null;
}

/** `undefined` = not known yet, `null` = signed out. */
let current: SessionHint | null | undefined;
let loading: Promise<void> | null = null;
const listeners = new Set<() => void>();

function emit() {
  for (const listener of listeners) listener();
}

async function load() {
  try {
    const response = await fetch("/api/auth/get-session", { credentials: "same-origin", cache: "no-store" });
    const body = response.ok ? ((await response.json()) as { user?: { role?: string | null } } | null) : null;
    current = body?.user ? { role: body.user.role ?? null } : null;
  } catch {
    current = null;
  }
  emit();
}

function whenIdle(task: () => void) {
  if ("requestIdleCallback" in window) window.requestIdleCallback(task, { timeout: 2000 });
  else setTimeout(task, 200);
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  if (current === undefined && !loading) loading = new Promise((resolve) => whenIdle(() => void load().then(resolve)));
  return () => listeners.delete(listener);
}


export function useSessionHint(): SessionHint | null | undefined {
  return useSyncExternalStore(
    subscribe,
    () => current,
    () => undefined,
  );
}

/** Signs out without loading the auth client. */
export async function signOutQuietly() {
  await fetch("/api/auth/sign-out", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}", credentials: "same-origin" });
  current = null;
  emit();
}
