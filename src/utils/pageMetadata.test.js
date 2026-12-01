import { describe, expect, it } from "vitest";

import {
  DEFAULT_TITLE,
  DESCRIPTION_LIMIT,
  SITE_NAME,
  fullTitle,
  pageMetadata,
  shortenDescription,
  socialMetadata,
} from "./pageMetadata";

describe("fullTitle", () => {
  it("adds the name after the page title", () => {
    expect(fullTitle("Blog")).toBe("Blog | Miroslav Jović");
  });

  it("uses the default title when the page has none", () => {
    expect(fullTitle()).toBe(DEFAULT_TITLE);
    expect(fullTitle("")).toBe(DEFAULT_TITLE);
  });
});

describe("shortenDescription", () => {
  it("keeps a short text as it is", () => {
    expect(shortenDescription("A short post.")).toBe("A short post.");
  });

  it("keeps a text that is exactly at the limit", () => {
    const text = "a".repeat(DESCRIPTION_LIMIT);
    expect(shortenDescription(text)).toBe(text);
  });

  it("cuts a long text on a whole word and fits in the limit", () => {
    const text = "word ".repeat(60);
    const short = shortenDescription(text);
    expect(short.length).toBeLessThanOrEqual(DESCRIPTION_LIMIT);
    expect(short.endsWith("word…")).toBe(true);
  });

  it("does not leave a comma or a dot before the ending", () => {
    const text = `${"a".repeat(140)}, ${"b".repeat(30)}`;
    expect(shortenDescription(text)).toBe(`${"a".repeat(140)}…`);
  });

  it("cuts a long text without spaces", () => {
    const short = shortenDescription("x".repeat(300));
    expect(short).toBe(`${"x".repeat(DESCRIPTION_LIMIT - 1)}…`);
  });

  it("joins new lines and extra spaces", () => {
    expect(shortenDescription("  one\n\ntwo   three ")).toBe("one two three");
  });

  it("returns an empty text for a missing description", () => {
    expect(shortenDescription(undefined)).toBe("");
    expect(shortenDescription(null)).toBe("");
  });
});

describe("socialMetadata", () => {
  it("uses the same title and description for openGraph and twitter", () => {
    const social = socialMetadata({ title: "Blog", description: "About the blog", path: "/blog" });

    expect(social.openGraph).toMatchObject({
      title: "Blog | Miroslav Jović",
      description: "About the blog",
      url: "/blog",
      siteName: SITE_NAME,
      type: "website",
    });
    expect(social.twitter).toMatchObject({
      card: "summary_large_image",
      title: "Blog | Miroslav Jović",
      description: "About the blog",
      creator: SITE_NAME,
    });
  });

  it("names the shared image of the site, 1200 x 630", () => {
    const social = socialMetadata({ title: "Blog", description: "About the blog", path: "/blog" });

    expect(social.openGraph.images).toEqual([
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: DEFAULT_TITLE,
        type: "image/png",
      },
    ]);
    expect(social.twitter.images[0].url).toBe("/twitter-image");
  });

  it("has no url when there is no path", () => {
    const social = socialMetadata({ description: "Text" });
    expect(social.openGraph).not.toHaveProperty("url");
    expect(social.openGraph.title).toBe(DEFAULT_TITLE);
  });
});

describe("pageMetadata", () => {
  it("sets the title, description and canonical of the page", () => {
    const metadata = pageMetadata({
      title: "Contact",
      description: "Get in touch",
      path: "/contact",
    });

    expect(metadata.title).toBe("Contact");
    expect(metadata.description).toBe("Get in touch");
    expect(metadata.alternates).toEqual({ canonical: "/contact" });
    expect(metadata.openGraph.url).toBe("/contact");
    expect(metadata.twitter.card).toBe("summary_large_image");
  });

  it("leaves the title out on a page that uses the default title", () => {
    const metadata = pageMetadata({ description: "Home", path: "/" });
    expect(metadata).not.toHaveProperty("title");
    expect(metadata.openGraph.title).toBe(DEFAULT_TITLE);
  });

  it("passes the type to openGraph", () => {
    const metadata = pageMetadata({
      title: "Post",
      description: "Text",
      path: "/blog/post",
      type: "article",
    });
    expect(metadata.openGraph.type).toBe("article");
  });
});
