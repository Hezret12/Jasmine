/**
 * A small fixed-window limiter for the public forms, kept in memory per server
 * process. Enough to stop a script flooding one instance; with several instances,
 * move the counters to the database or Redis.
 */
import "server-only";

import { headers } from "next/headers";

const windows = new Map<string, { start: number; hits: number }>();

/** `true` when `key` may act again: at most `limit` times per `windowMs`. */
export function allow(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const current = windows.get(key);
  if (!current || now - current.start >= windowMs) {
    windows.set(key, { start: now, hits: 1 });
    if (windows.size > 10_000) {
      for (const [entry, value] of windows) if (now - value.start >= windowMs) windows.delete(entry);
    }
    return true;
  }
  current.hits += 1;
  return current.hits <= limit;
}

/** The visitor's address as the proxy in front of the app reports it. */
export async function clientAddress() {
  const list = await headers();
  return list.get("x-forwarded-for")?.split(",")[0]?.trim() || list.get("x-real-ip") || "unknown";
}
