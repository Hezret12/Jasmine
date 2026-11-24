/** The photos the site shows in its fixed places, with editors' replacements applied (cached). */
import "server-only";

import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { db } from "@/server/db";
import { media, siteImage } from "@/server/db/schema";
import { mediaUrl } from "@/server/media";
import { defaultSiteImages, isSiteImageSlot, type SiteImages } from "@/features/site-images/slots";

export const SITE_IMAGES_TAG = "site-images";

/** Replaced places only, straight from the database. */
export async function loadReplacedImages(): Promise<Partial<SiteImages>> {
  const rows = await db.select({ slot: siteImage.slot, file: media }).from(siteImage).innerJoin(media, eq(media.id, siteImage.mediaId));
  return Object.fromEntries(rows.filter((row) => isSiteImageSlot(row.slot)).map((row) => [row.slot, mediaUrl(row.file)]));
}

/** Every place's photo for the public site. Cached until an editor changes one. */
export const getSiteImages = unstable_cache(
  async (): Promise<SiteImages> => ({ ...defaultSiteImages, ...(await loadReplacedImages()) }),
  ["site-images:v1"],
  { tags: [SITE_IMAGES_TAG] },
);
