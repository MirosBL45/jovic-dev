// react/next stuff
import { notFound } from "next/navigation";
import { connection } from "next/server";

// components
import SlugCard from "@/components/UIComponents/Cards/SlugCard";
// import ScrollButton from "@/components/UIComponents/ScrollButton/ScrollButton";
import { pageMetadata, shortenDescription } from "@/utils/pageMetadata";
import { getPublicPost } from "@/utils/postsData";

// style
import styles from "./page.module.css";

// function for catching data
async function getData(slug) {
  // read on every request, so an edit or a deleted post shows at once, without a new deploy
  await connection();
  const post = await getPublicPost(slug);

  if (!post) {
    return notFound();
  }

  return post;
}

// Dynamic metadata
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const post = await getData(slug);
  // the image of a post is base64, so a shared post uses the image of the site
  return pageMetadata({
    title: post.title,
    description: shortenDescription(post.description1),
    path: `/blog/${slug}`,
    type: "article",
  });
}

async function BlogPost({ params }) {
  const { slug } = await params;
  const data = await getData(slug);

  const articleData1 = {
    title: `${data.title}`,
    headline1: `${data.headline1}`,
    description1: `${data.description1}`,
    username: `${data.username}`,
    createdAt: `${data.createdAt}`,
    image: `${data.image}`,
    content1: `${data.content1}`,
  };

  const articleData2 = {
    title: `${data.title}`,
    headline1: `${data.headline2}`,
    description1: `${data.description2}`,
    username: `${data.username}`,
    createdAt: `${data.createdAt}`,
    image: `${data.imagesecond}`,
    content1: `${data.content2}`,
  };

  return (
    <>
      {!data ? (
        notFound()
      ) : (
        <main>
          <h2 className={styles.blogTitle}>{data.title}</h2>
          <SlugCard data={articleData1} />
          <SlugCard data={articleData2} />
        </main>
      )}
      {/* <ScrollButton /> */}
    </>
  );
}

export default BlogPost;
