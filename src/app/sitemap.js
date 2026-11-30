// stuff for data
import connectToDB from "@/utils/db";
import Post from "@/models/Post";
import { PUBLIC_POSTS_FILTER } from "@/utils/postApproval";
import { sitemapEntries } from "@/utils/sitemapEntries";

// new posts get into the sitemap at most an hour later, without a new deploy
export const revalidate = 3600;

async function getApprovedPosts() {
  try {
    await connectToDB();
    // only the address and the date, never the base64 images
    return await Post.find(PUBLIC_POSTS_FILTER).select("slug updatedAt -_id").lean();
  } catch (error) {
    console.error("Sitemap: approved posts could not be read.", error);
    return [];
  }
}

export default async function sitemap() {
  const posts = await getApprovedPosts();
  return sitemapEntries(posts);
}
