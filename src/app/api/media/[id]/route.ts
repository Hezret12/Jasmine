import { getCurrentUser } from "@/server/auth";
import { isStaffRole } from "@/server/auth/permissions";
import { findMediaById, readStoredFile } from "@/server/media";

/** Private files (CVs): staff only, never cached by shared caches. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user || !isStaffRole(user.role)) return new Response("Forbidden", { status: 403 });

  const { id } = await params;
  const row = await findMediaById(id);
  if (!row || row.storage !== "private") return new Response("Not found", { status: 404 });

  const body = await readStoredFile(row).catch(() => null);
  if (!body) return new Response("Not found", { status: 404 });

  return new Response(new Uint8Array(body), {
    headers: {
      "Content-Type": row.mimeType,
      "Content-Length": String(body.byteLength),
      "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(row.originalName)}`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
