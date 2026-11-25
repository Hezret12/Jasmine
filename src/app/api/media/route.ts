import { NextResponse } from "next/server";

import { getAdminI18n } from "@/i18n/admin/server";
import { getCurrentUser } from "@/server/auth";
import { isStaffRole } from "@/server/auth/permissions";
import { mediaUrl, saveUpload, UploadError } from "@/server/media";

/** Purposes staff may upload for from the admin. */
const PURPOSES = ["image", "document"] as const;

/**
 * Admin uploads: `POST /api/media?purpose=image|document` with a `file` field.
 * A route handler rather than a Server Action, so large files are not limited by
 * the Server Action body size.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  const { t } = await getAdminI18n();
  if (!user || !isStaffRole(user.role)) return NextResponse.json({ error: t.shell.errors.forbidden }, { status: 403 });

  const purpose = new URL(request.url).searchParams.get("purpose");
  if (!PURPOSES.includes(purpose as (typeof PURPOSES)[number])) return NextResponse.json({ error: t.shell.errors.upload }, { status: 400 });

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: t.shell.errors.upload }, { status: 400 });

  try {
    const row = await saveUpload(file, purpose as (typeof PURPOSES)[number], user.id);
    return NextResponse.json({ id: row.id, url: mediaUrl(row), name: row.originalName, size: row.sizeBytes, mimeType: row.mimeType });
  } catch (error) {
    if (error instanceof UploadError) {
      const message = { size: t.shell.errors.uploadSize, empty: t.shell.errors.uploadEmpty, type: t.shell.errors.uploadType }[error.reason];
      return NextResponse.json({ error: message }, { status: 400 });
    }
    console.error("[media upload]", error);
    return NextResponse.json({ error: t.shell.errors.upload }, { status: 500 });
  }
}
