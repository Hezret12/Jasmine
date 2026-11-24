/** Photos per article; the first one is the cover. */
export const NEWS_MAX_IMAGES = 5;

/** Upload limits checked in the browser before uploading (the server checks its own limits again). */
export const NEWS_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const NEWS_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const NEWS_IMAGE_ACCEPT = NEWS_IMAGE_TYPES.join(",");

