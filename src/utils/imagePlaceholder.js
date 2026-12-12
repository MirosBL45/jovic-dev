// Shimmer shown by next/image until an image without its own blur (base64 from the database) loads.
// The gray is semi-transparent, so it takes the tone of the light or dark background under it.
const SHIMMER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="230" viewBox="0 0 400 230" preserveAspectRatio="none">
<defs><linearGradient id="shimmer">
<stop offset="20%" stop-color="#808080" stop-opacity="0.12"/>
<stop offset="50%" stop-color="#808080" stop-opacity="0.28"/>
<stop offset="80%" stop-color="#808080" stop-opacity="0.12"/>
</linearGradient></defs>
<rect width="400" height="230" fill="#808080" fill-opacity="0.12"/>
<rect width="400" height="230" fill="url(#shimmer)">
<animate attributeName="x" from="-400" to="400" dur="1.2s" repeatCount="indefinite"/>
</rect>
</svg>`;

export const SHIMMER_PLACEHOLDER = `data:image/svg+xml,${encodeURIComponent(SHIMMER_SVG)}`;

// Static imports (jpg, png, webp, avif) get blurDataURL from Next at build time; everything else gets the shimmer.
export function getImagePlaceholder(src) {
  if (src && typeof src === "object" && src.blurDataURL) {
    return "blur";
  }
  return SHIMMER_PLACEHOLDER;
}
