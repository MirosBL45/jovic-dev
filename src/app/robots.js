import { SITE_URL } from "@/utils/pageMetadata";

// The dashboard is not disallowed here: Google has to open it to see its noindex
export default function robots() {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
