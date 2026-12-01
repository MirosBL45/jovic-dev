import { SITE_URL } from "./pageMetadata";

// Public pages of the site; dashboard, login and register are left out on purpose
export const PUBLIC_PATHS = [
  "/",
  "/portfolio",
  "/portfolio/apps",
  "/portfolio/games",
  "/portfolio/websites",
  "/blog",
  "/contact",
  "/privacy",
  "/terms",
];

// Sitemap entries for the public pages and the approved posts ({ slug, updatedAt })
export function sitemapEntries(posts = []) {
  const pages = PUBLIC_PATHS.map((path) => ({ url: `${SITE_URL}${path === "/" ? "" : path}` }));

  const blogPosts = posts
    .filter((post) => post?.slug)
    .map((post) => ({
      url: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
      ...(post.updatedAt && { lastModified: new Date(post.updatedAt) }),
    }));

  return [...pages, ...blogPosts];
}
