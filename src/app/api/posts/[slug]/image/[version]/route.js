// react/next stuff
import { NextResponse } from "next/server";

// stuff for data
import { MESSAGES } from "@/utils/messages";
import { parseImageDataUrl, readImageVersion } from "@/utils/postImage";
import { getPublicPostImage } from "@/utils/postsData";

// 31 days; a changed image gets a new address, so the old one may stay in the cache
const CACHE_CONTROL = "public, max-age=2678400, immutable";

// The first image of an approved post as a real image, so next/image can make smaller versions of it.
export const GET = async (request, { params }) => {
  const { slug, version } = await params;

  //fetch
  try {
    const updatedAt = readImageVersion(request.url, slug, version);
    const image = updatedAt && parseImageDataUrl(await getPublicPostImage(slug, updatedAt));
    if (!image) {
      return NextResponse.json({ error: MESSAGES.POST_NOT_FOUND }, { status: 404 });
    }

    return new NextResponse(image.body, {
      status: 200,
      headers: { "Content-Type": image.contentType, "Cache-Control": CACHE_CONTROL },
    });
  } catch (error) {
    console.error("GET /api/posts/[slug]/image/[version] failed:", error);
    return NextResponse.json({ error: "Database Error" }, { status: 500 });
  }
};
