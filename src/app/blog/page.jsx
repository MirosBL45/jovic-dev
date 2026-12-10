// react/next stuff
import { connection } from "next/server";

// components
import BlogsCard from "@/components/UIComponents/Cards/BlogsCard";
// import ScrollButton from "@/components/UIComponents/ScrollButton/ScrollButton";
import { pageMetadata } from "@/utils/pageMetadata";
import { getPublicPosts } from "@/utils/postsData";

// function for catching data
async function getData() {
  // read on every request, so a new or approved post shows at once, without a new deploy
  await connection();
  return getPublicPosts();
}

// Static metadata
export const metadata = pageMetadata({
  title: "Blog",
  description:
    "Articles about frontend development, JavaScript, React, CSS and web performance. Register in the dashboard to write and publish your own post.",
  path: "/blog",
});

async function Blog() {
  const data = await getData();

  return (
    <>
      <BlogsCard data={data} />
      {/* <ScrollButton /> */}
    </>
  );
}

export default Blog;
