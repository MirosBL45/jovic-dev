// The first image of a post at its own address, so the blog list carries only a link to it.
import { IMAGE_DATA_URL } from "./postValidation";

// The version is the time of the last change, so a new image gets a new address and never an old cached one.
// It is in the path and not in ?v=, so next.config.js can refuse every address with a query.
export function getPostImageUrl(slug, updatedAt) {
  return `/api/posts/${encodeURIComponent(slug)}/image/${new Date(updatedAt).getTime()}`;
}

// Returns the version as a date, or null when the path is not exactly the one getPostImageUrl makes.
// Any other spelling of the same address would make Next optimize the same image again, and that is limited per month.
export function readImageVersion(requestUrl, slug, version) {
  const updatedAt = new Date(Number(version));

  if (Number.isNaN(updatedAt.getTime())) {
    return null;
  }
  return new URL(requestUrl).pathname === getPostImageUrl(slug, updatedAt) ? updatedAt : null;
}

// Splits the base64 data URL from the database into the type and the bytes of the image.
export function parseImageDataUrl(dataUrl) {
  const match = IMAGE_DATA_URL.exec(dataUrl);
  return match ? { contentType: match[1], body: Buffer.from(match[2], "base64") } : null;
}
