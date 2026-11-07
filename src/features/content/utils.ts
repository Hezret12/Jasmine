/**
 * Helpers that let the content editor treat any dictionary block as a flat
 * list of text fields, addressed by dot paths such as `stats.0.label`.
 */

export interface TextField {
  path: string;
  value: string;
}

/** Collects every string in `value` (nested objects and arrays included), in document order. */
export function flattenText(value: unknown, prefix = ""): TextField[] {
  if (typeof value === "string") return [{ path: prefix, value }];
  if (value === null || typeof value !== "object") return [];

  return Object.entries(value).flatMap(([key, child]) => flattenText(child, prefix ? `${prefix}.${key}` : key));
}

export function getAtPath(value: unknown, path: string): string {
  const result = path.split(".").reduce<unknown>((current, key) => (current as Record<string, unknown> | undefined)?.[key], value);
  return typeof result === "string" ? result : "";
}

/** Sets a string at `path`, mutating `target` (callers pass a clone). */
export function setAtPath(target: unknown, path: string, value: string) {
  const keys = path.split(".");
  const last = keys.pop();
  const parent = keys.reduce<unknown>((current, key) => (current as Record<string, unknown> | undefined)?.[key], target);
  if (last !== undefined && parent && typeof parent === "object") (parent as Record<string, unknown>)[last] = value;
}

const WORD_OVERRIDES: Record<string, string> = { cta: "Button", alt: "alt text", tk: "TK", ru: "RU", en: "EN" };

/** `stats.0.label` → `Stats 1 · Label`, `ctaCatalog` → `Button catalog`. */
export function fieldLabel(path: string) {
  return path
    .split(".")
    .map((segment) => {
      if (/^\d+$/.test(segment)) return String(Number(segment) + 1);
      const words = segment
        .replace(/([a-z])([A-Z])/g, "$1 $2")
        .toLowerCase()
        .split(" ")
        .map((word) => WORD_OVERRIDES[word] ?? word)
        .join(" ");
      return words.charAt(0).toUpperCase() + words.slice(1);
    })
    .join(" · ")
    .replace(/ · (\d+)/g, " $1");
}
