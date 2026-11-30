// Metadata of every page is built here, because Next merges metadata shallowly:
// a page that sets its own openGraph or twitter loses everything from the root layout.

export const SITE_URL = "https://miroslavjovic.com";
export const SITE_NAME = "Miroslav Jović";
export const DEFAULT_TITLE = "Miroslav Jović | Frontend Developer";
export const TITLE_TEMPLATE = "%s | Miroslav Jović";
export const SITE_DESCRIPTION =
  "Frontend developer building fast, responsive websites and web apps with React and Next.js. Explore my portfolio, blog and the technologies I work with.";

// Google shows about 155 characters of a description in search results
export const DESCRIPTION_LIMIT = 155;

// The shared image of the site (src/app/opengraph-image.js and twitter-image.js).
// A page with its own openGraph does not get it from the root, so every page names it.
export const SHARE_IMAGE_SIZE = { width: 1200, height: 630 };
const shareImage = (url) => ({ url, ...SHARE_IMAGE_SIZE, alt: DEFAULT_TITLE, type: "image/png" });

// The title as it is shown in the tab, the same as the root layout template makes it
export function fullTitle(title) {
  return title ? TITLE_TEMPLATE.replace("%s", title) : DEFAULT_TITLE;
}

// Cuts a long text on a whole word and ends it with "…", so it fits in the limit
export function shortenDescription(text, limit = DESCRIPTION_LIMIT) {
  const clean = String(text ?? "")
    .replace(/\s+/g, " ")
    .trim();
  if (clean.length <= limit) {
    return clean;
  }

  const cut = clean.slice(0, limit - 1);
  const lastSpace = cut.lastIndexOf(" ");
  const words = lastSpace > 0 ? cut.slice(0, lastSpace) : cut;
  return `${words.replace(/[\s,.;:!?-]+$/, "")}…`;
}

// openGraph and twitter with the same title and description as the page
export function socialMetadata({ title, description, path, type = "website" }) {
  const shownTitle = fullTitle(title);

  return {
    openGraph: {
      title: shownTitle,
      description,
      ...(path && { url: path }),
      siteName: SITE_NAME,
      type,
      images: [shareImage("/opengraph-image")],
    },
    twitter: {
      card: "summary_large_image",
      title: shownTitle,
      description,
      creator: SITE_NAME,
      images: [shareImage("/twitter-image")],
    },
  };
}

// Full metadata of one public page; without a title the page uses the default title
export function pageMetadata({ title, description, path, type }) {
  return {
    ...(title && { title }),
    description,
    alternates: { canonical: path },
    ...socialMetadata({ title, description, path, type }),
  };
}
