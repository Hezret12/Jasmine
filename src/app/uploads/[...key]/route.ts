import { findMedia, readStoredFile } from "@/server/media";

type Context = { params: Promise<{ key: string[] }> };

async function headersFor({ params }: Context) {
  const { key } = await params;
  const row = await findMedia("uploads", key.join("/"));
  if (!row) return null;
  return {
    row,
    headers: {
      "Content-Type": row.mimeType,
      "Content-Length": String(row.sizeBytes),
      // Next.js drops Content-Length from an empty HEAD response; this one survives.
      "X-File-Size": String(row.sizeBytes),
      "Cache-Control": "public, max-age=31536000, immutable",
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(row.originalName)}`,
      "X-Content-Type-Options": "nosniff",
    },
  };
}

/** Public uploads (photos, certificate documents). Keys are unique, so the files never change. */
export async function GET(_request: Request, context: Context) {
  const found = await headersFor(context);
  if (!found) return new Response("Not found", { status: 404 });

  const body = await readStoredFile(found.row).catch(() => null);
  if (!body) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(body), { headers: { ...found.headers, "Content-Length": String(body.byteLength) } });
}

/** Type and size without the bytes (the admin shows them next to a photo). */
export async function HEAD(_request: Request, context: Context) {
  const found = await headersFor(context);
  if (!found) return new Response(null, { status: 404 });
  return new Response(null, { headers: found.headers });
}
