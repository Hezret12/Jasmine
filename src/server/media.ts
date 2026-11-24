/**
 * Uploaded files. The bytes live on disk under STORAGE_DIR (default `./storage`),
 * the metadata in the `media` table:
 *
 *  - `public`  — photos shipped in /public; the row's `path` is their URL (`/images/…`).
 *  - `uploads` — uploaded files everyone may see, served at `/uploads/<key>`.
 *  - `private` — uploaded files only staff may open (CVs), served at `/api/media/<id>`.
 *
 * Forms keep working with URLs; `resolveMediaUrl` maps a URL back to its `media` row
 * when something is saved. Moving to object storage (S3, R2…) only changes this file
 * and the two routes that serve the files.
 */
import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, stat, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

import { and, eq, inArray } from "drizzle-orm";

import { db } from "@/server/db";
import { media } from "@/server/db/schema";

type MediaRow = typeof media.$inferSelect;
type Executor = Pick<typeof db, "select" | "insert">;
export type UploadStorage = "uploads" | "private";

export const STORAGE_ROOT = path.resolve(/* turbopackIgnore: true */ process.env.STORAGE_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), "storage"));
const PUBLIC_ROOT = path.join(/* turbopackIgnore: true */ process.cwd(), "public");

export const UPLOADS_PREFIX = "/uploads/";

/** What may be uploaded, per purpose. */
export const UPLOAD_RULES = {
  image: { storage: "uploads", maxBytes: 8 * 1024 * 1024, types: ["image/jpeg", "image/png", "image/webp", "image/avif"] },
  document: {
    storage: "uploads",
    maxBytes: 10 * 1024 * 1024,
    types: ["image/jpeg", "image/png", "image/webp", "application/pdf"],
  },
  cv: {
    storage: "private",
    maxBytes: 5 * 1024 * 1024,
    types: [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/rtf",
      "text/rtf",
    ],
  },
} as const satisfies Record<string, { storage: UploadStorage; maxBytes: number; types: readonly string[] }>;
export type UploadPurpose = keyof typeof UPLOAD_RULES;

const EXTENSIONS: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "application/pdf": ".pdf",
  "application/msword": ".doc",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ".docx",
  "application/rtf": ".rtf",
  "text/rtf": ".rtf",
};

/** Browsers send an empty or generic type for some documents; fall back to the extension. */
const TYPE_BY_EXTENSION: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ".rtf": "application/rtf",
};

export class UploadError extends Error {
  constructor(readonly reason: "type" | "size" | "empty") {
    super(`Upload rejected: ${reason}`);
  }
}

function detectType(file: File) {
  const byExtension = TYPE_BY_EXTENSION[path.extname(file.name).toLowerCase()];
  if (file.type && file.type !== "application/octet-stream") return file.type;
  return byExtension ?? "";
}

/** Checks the first bytes too, so a renamed executable is not stored as a "PDF". */
function matchesSignature(type: string, bytes: Uint8Array) {
  const starts = (...signature: number[]) => signature.every((byte, index) => bytes[index] === byte);
  switch (type) {
    case "image/jpeg":
      return starts(0xff, 0xd8, 0xff);
    case "image/png":
      return starts(0x89, 0x50, 0x4e, 0x47);
    case "image/webp":
      return starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45;
    case "image/avif":
      return bytes[4] === 0x66 && bytes[5] === 0x74 && bytes[6] === 0x79 && bytes[7] === 0x70;
    case "application/pdf":
      return starts(0x25, 0x50, 0x44, 0x46);
    case "application/msword":
      return starts(0xd0, 0xcf, 0x11, 0xe0);
    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
      return starts(0x50, 0x4b);
    case "application/rtf":
    case "text/rtf":
      return starts(0x7b, 0x5c, 0x72, 0x74, 0x66);
    default:
      return false;
  }
}

/** Absolute path of a stored file, refusing anything that would escape its folder. */
function storedFilePath(storage: UploadStorage, key: string) {
  const base = path.join(STORAGE_ROOT, storage);
  const full = path.resolve(base, key);
  if (!full.startsWith(base + path.sep)) throw new Error("Invalid media key");
  return full;
}

/** Validates and stores an uploaded file, and records it in `media`. */
export async function saveUpload(file: File, purpose: UploadPurpose, userId: string | null): Promise<MediaRow> {
  const rule = UPLOAD_RULES[purpose];
  if (file.size === 0) throw new UploadError("empty");
  if (file.size > rule.maxBytes) throw new UploadError("size");
  const type = detectType(file);
  if (!(rule.types as readonly string[]).includes(type)) throw new UploadError("type");

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!matchesSignature(type, bytes)) throw new UploadError("type");

  const now = new Date();
  const key = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, "0")}/${randomUUID()}${EXTENSIONS[type]}`;
  const target = storedFilePath(rule.storage, key);
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, bytes);

  try {
    const [row] = await db
      .insert(media)
      .values({
        storage: rule.storage,
        path: key,
        // Only the visible name is kept: no folders, no control characters.
        originalName: path.basename(file.name).replace(/[\u0000-\u001f]/g, "").slice(0, 200) || `file${EXTENSIONS[type]}`,
        mimeType: type,
        sizeBytes: file.size,
        createdBy: userId,
      })
      .returning();
    return row;
  } catch (error) {
    await unlink(target).catch(() => undefined);
    throw error;
  }
}

/** The URL a media row is served at. */
export function mediaUrl(row: Pick<MediaRow, "id" | "storage" | "path">) {
  if (row.storage === "public") return row.path;
  if (row.storage === "uploads") return `${UPLOADS_PREFIX}${row.path}`;
  return `/api/media/${row.id}`;
}

export class UnknownMediaError extends Error {}

/**
 * The `media` id behind a URL from a form: an uploaded file (`/uploads/<key>`), or a
 * photo shipped in /public (recorded on first use).
 */
export async function resolveMediaUrl(executor: Executor, url: string, userId: string | null): Promise<string> {
  if (url.startsWith(UPLOADS_PREFIX)) {
    const key = decodeURIComponent(url.slice(UPLOADS_PREFIX.length));
    const [row] = await executor
      .select({ id: media.id })
      .from(media)
      .where(and(eq(media.storage, "uploads"), eq(media.path, key)));
    if (!row) throw new UnknownMediaError(url);
    return row.id;
  }

  if (!/^\/images\/[\w./-]+\.(jpe?g|png|webp|avif|pdf)$/i.test(url) || url.includes("..")) throw new UnknownMediaError(url);
  const [known] = await executor
    .select({ id: media.id })
    .from(media)
    .where(and(eq(media.storage, "public"), eq(media.path, url)));
  if (known) return known.id;

  const file = path.join(PUBLIC_ROOT, url);
  const info = await stat(file).catch(() => null);
  if (!info?.isFile()) throw new UnknownMediaError(url);
  const [row] = await executor
    .insert(media)
    .values({
      storage: "public",
      path: url,
      originalName: path.basename(url),
      mimeType: TYPE_BY_EXTENSION[path.extname(url).toLowerCase()] ?? "application/octet-stream",
      sizeBytes: info.size,
      createdBy: userId,
    })
    .onConflictDoNothing()
    .returning({ id: media.id });
  if (row) return row.id;
  // Recorded meanwhile by a parallel save.
  const [again] = await executor
    .select({ id: media.id })
    .from(media)
    .where(and(eq(media.storage, "public"), eq(media.path, url)));
  return again.id;
}

/**
 * Deletes media rows nothing points at any more, and their files. Rows still in use
 * are kept (the foreign keys refuse the delete). Best effort: never throws.
 */
export async function deleteUnusedMedia(ids: (string | null | undefined)[]) {
  const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))];
  for (const id of unique) {
    try {
      const [row] = await db.delete(media).where(eq(media.id, id)).returning();
      if (row && row.storage !== "public") await unlink(storedFilePath(row.storage, row.path)).catch(() => undefined);
    } catch {
      // Still referenced somewhere: keep it.
    }
  }
}

/** Reads a stored file for one of the serving routes. */
export async function readStoredFile(row: Pick<MediaRow, "storage" | "path">) {
  if (row.storage === "public") throw new Error("Public files are served by Next.js");
  return readFile(storedFilePath(row.storage, row.path));
}

export async function findMedia(storage: UploadStorage, key: string) {
  const [row] = await db
    .select()
    .from(media)
    .where(and(eq(media.storage, storage), eq(media.path, key)));
  return row;
}

export async function findMediaById(id: string) {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return undefined;
  const [row] = await db.select().from(media).where(eq(media.id, id));
  return row;
}

export async function mediaByIds(ids: string[]) {
  if (ids.length === 0) return new Map<string, MediaRow>();
  const rows = await db.select().from(media).where(inArray(media.id, ids));
  return new Map(rows.map((row) => [row.id, row]));
}
