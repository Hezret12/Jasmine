/** Splits a textarea into list points — one per non-empty line, leading bullets stripped. */
export function toLines(text: string) {
  return text
    .split("\n")
    .map((line) => line.replace(/^\s*[-•*–]\s*/, "").trim())
    .filter(Boolean);
}

/** Inverse of `toLines`, for loading a vacancy into the editor. */
export function fromLines(lines: string[]) {
  return lines.join("\n");
}

/** `182000` → `178 KB`, `2400000` → `2.3 MB`. */
export function formatFileSize(bytes: number) {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}
