import { describe, expect, it } from "vitest";

import { getImagePlaceholder, SHIMMER_PLACEHOLDER } from "./imagePlaceholder";

describe("getImagePlaceholder", () => {
  it("uses blur for a static import that has blurDataURL", () => {
    const staticImage = {
      src: "/_next/static/media/a.webp",
      blurDataURL: "data:image/webp;base64,AAA",
    };
    expect(getImagePlaceholder(staticImage)).toBe("blur");
  });

  it("uses the shimmer for a base64 image from the database", () => {
    expect(getImagePlaceholder("data:image/jpeg;base64,AAA")).toBe(SHIMMER_PLACEHOLDER);
  });

  it("uses the shimmer for a static import without blurDataURL (svg)", () => {
    expect(getImagePlaceholder({ src: "/_next/static/media/a.svg" })).toBe(SHIMMER_PLACEHOLDER);
  });

  it("uses the shimmer when there is no src", () => {
    expect(getImagePlaceholder(undefined)).toBe(SHIMMER_PLACEHOLDER);
    expect(getImagePlaceholder("")).toBe(SHIMMER_PLACEHOLDER);
  });

  it("gives next/image a valid data:image placeholder", () => {
    expect(SHIMMER_PLACEHOLDER.startsWith("data:image/svg+xml,")).toBe(true);
  });
});
