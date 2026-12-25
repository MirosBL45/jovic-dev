import { describe, expect, it } from "vitest";

import { getPostImageUrl, parseImageDataUrl, readImageVersion } from "./postImage";

const updatedAt = "2026-11-28T10:00:00.123Z";
const version = Date.parse(updatedAt);
const site = "https://example.com";

describe("getPostImageUrl", () => {
  it("has the time of the last change as the version", () => {
    expect(getPostImageUrl("my-post", updatedAt)).toBe(`/api/posts/my-post/image/${version}`);
  });

  it("gives the same address for a Date and for its ISO string", () => {
    expect(getPostImageUrl("my-post", new Date(updatedAt))).toBe(
      getPostImageUrl("my-post", updatedAt)
    );
  });

  it("changes when the post changes", () => {
    expect(getPostImageUrl("my-post", "2026-11-28T10:00:00.124Z")).not.toBe(
      getPostImageUrl("my-post", updatedAt)
    );
  });
});

describe("readImageVersion", () => {
  it.each(["my-post", "react-and-next.js", "naša objava"])(
    "reads the date back from the address of %s",
    (slug) => {
      const url = `${site}${getPostImageUrl(slug, updatedAt)}`;

      expect(readImageVersion(url, slug, String(version))).toEqual(new Date(updatedAt));
    }
  );

  it.each([
    ["a version that is not a number", "abc"],
    ["NaN", "NaN"],
    ["a number too large for a date", "99999999999999999"],
    ["a leading zero", `0${version}`],
    ["a decimal", `${version}.0`],
    ["a space", ` ${version}`],
  ])("returns null for %s", (_, wrongVersion) => {
    const url = `${site}/api/posts/my-post/image/${wrongVersion}`;

    expect(readImageVersion(url, "my-post", wrongVersion)).toBeNull();
  });

  it("returns null when a letter of the address is encoded", () => {
    const url = `${site}/api/posts/%6Dy-post/image/${version}`;

    expect(readImageVersion(url, "my-post", String(version))).toBeNull();
  });
});

describe("parseImageDataUrl", () => {
  it.each(["image/png", "image/jpeg", "image/webp", "image/gif"])(
    "reads the type and the bytes of %s",
    (type) => {
      const bytes = Buffer.from([0, 1, 2, 250, 255]);

      const image = parseImageDataUrl(`data:${type};base64,${bytes.toString("base64")}`);

      expect(image.contentType).toBe(type);
      expect(image.body.equals(bytes)).toBe(true);
    }
  );

  it.each([
    ["an SVG", "data:image/svg+xml;base64,PHN2Zz4="],
    ["HTML", "data:text/html;base64,PGI+"],
    ["a link", "https://example.com/a.png"],
    ["an empty string", ""],
    ["null", null],
    ["undefined", undefined],
  ])("returns null for %s", (_, value) => {
    expect(parseImageDataUrl(value)).toBeNull();
  });
});
