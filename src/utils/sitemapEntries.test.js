import { describe, expect, it } from "vitest";

import { PUBLIC_PATHS, sitemapEntries } from "./sitemapEntries";

describe("sitemapEntries", () => {
  it("lists every public page with the full address", () => {
    const urls = sitemapEntries().map((entry) => entry.url);

    expect(urls).toEqual([
      "https://miroslavjovic.com",
      "https://miroslavjovic.com/portfolio",
      "https://miroslavjovic.com/portfolio/apps",
      "https://miroslavjovic.com/portfolio/games",
      "https://miroslavjovic.com/portfolio/websites",
      "https://miroslavjovic.com/blog",
      "https://miroslavjovic.com/contact",
      "https://miroslavjovic.com/privacy",
      "https://miroslavjovic.com/terms",
    ]);
  });

  it("does not list the dashboard, login or register", () => {
    expect(PUBLIC_PATHS.some((path) => path.startsWith("/dashboard"))).toBe(false);
  });

  it("adds every post with the date of the last change", () => {
    const updatedAt = new Date("2026-11-28T10:00:00.000Z");
    const entries = sitemapEntries([{ slug: "dark-mode", updatedAt }]);

    expect(entries.at(-1)).toEqual({
      url: "https://miroslavjovic.com/blog/dark-mode",
      lastModified: updatedAt,
    });
  });

  it("adds a post without a date only with its address", () => {
    const entries = sitemapEntries([{ slug: "old-post" }]);
    expect(entries.at(-1)).toEqual({ url: "https://miroslavjovic.com/blog/old-post" });
  });

  it("skips a post without a slug", () => {
    const entries = sitemapEntries([{ updatedAt: new Date() }, null]);
    expect(entries).toHaveLength(PUBLIC_PATHS.length);
  });
});
