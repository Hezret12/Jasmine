"use server";

/** Replacing the photos of the site's fixed places (Site content → Site images). */
import { eq } from "drizzle-orm";
import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, audit, staffAction } from "@/server/action";
import { db } from "@/server/db";
import { siteImage } from "@/server/db/schema";
import { deleteUnusedMedia, resolveMediaUrl, UnknownMediaError } from "@/server/media";
import { loadReplacedImages, SITE_IMAGES_TAG } from "@/features/site-images/data";
import { isSiteImageSlot, SITE_IMAGE_SLOTS, type SiteImageEntry, type SiteImageSlot } from "@/features/site-images/slots";

async function entries(): Promise<SiteImageEntry[]> {
  const replaced = await loadReplacedImages();
  return SITE_IMAGE_SLOTS.map(({ key, fallback }) => ({ slot: key, url: replaced[key] ?? fallback, isDefault: !replaced[key] }));
}

export async function listSiteImages(): Promise<ActionResult<SiteImageEntry[]>> {
  return staffAction("site-images.list", entries);
}

async function checkSlot(slot: string): Promise<SiteImageSlot> {
  if (!isSiteImageSlot(slot)) throw new ActionError((await getAdminI18n()).t.shell.errors.invalid, "invalid");
  return slot;
}

/** Puts an uploaded photo (its `/uploads/…` URL) in `slot`. */
export async function setSiteImage(slot: string, url: string): Promise<ActionResult<SiteImageEntry[]>> {
  return staffAction("site-images.set", async (user) => {
    const place = await checkSlot(slot);
    const [previous] = await db.select({ mediaId: siteImage.mediaId }).from(siteImage).where(eq(siteImage.slot, place));
    const mediaId = await resolveMediaUrl(db, url, user.id).catch(async (error) => {
      if (error instanceof UnknownMediaError) throw new ActionError((await getAdminI18n()).t.shell.errors.upload, "invalid");
      throw error;
    });
    await db
      .insert(siteImage)
      .values({ slot: place, mediaId, updatedBy: user.id })
      .onConflictDoUpdate({ target: siteImage.slot, set: { mediaId, updatedBy: user.id } });
    if (previous && previous.mediaId !== mediaId) await deleteUnusedMedia([previous.mediaId]);
    await audit(user, "site-image.set", "site_image", place);
    updateTag(SITE_IMAGES_TAG);
    return entries();
  });
}

/** Back to the photo shipped with the site. */
export async function resetSiteImage(slot: string): Promise<ActionResult<SiteImageEntry[]>> {
  return staffAction("site-images.reset", async (user) => {
    const place = await checkSlot(slot);
    const [row] = await db.delete(siteImage).where(eq(siteImage.slot, place)).returning({ mediaId: siteImage.mediaId });
    if (row) await deleteUnusedMedia([row.mediaId]);
    await audit(user, "site-image.reset", "site_image", place);
    updateTag(SITE_IMAGES_TAG);
    return entries();
  });
}
