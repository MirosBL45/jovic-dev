// Reading posts from the database, shared by the API routes and the blog pages.
import { cache } from "react";

import connectToDB from "@/utils/db";
import Post from "@/models/Post";
import {
  PENDING_POSTS_FILTER,
  PUBLIC_POSTS_FILTER,
  ownPendingPostsFilter,
  ownPostsFilter,
  publicPostFilter,
} from "@/utils/postApproval";

// Only what a card in the blog list shows, so the list never pulls the content and the second image.
export const BLOG_LIST_FIELDS = "_id title slug image description1 createdAt";

// the whole post except ownerId
export const FULL_POST_FIELDS = "-ownerId";

// The same shape the API sent as JSON before: the id and the dates as strings.
export function toPlainPost(post) {
  const plain = { ...post, _id: String(post._id) };
  for (const key of ["createdAt", "updatedAt"]) {
    if (plain[key] instanceof Date) {
      plain[key] = plain[key].toISOString();
    }
  }
  return plain;
}

async function findPosts(filter, fields) {
  await connectToDB();
  const posts = await Post.find(filter).select(fields).lean();
  return posts.map(toPlainPost);
}

export function getPublicPosts() {
  return findPosts(PUBLIC_POSTS_FILTER, BLOG_LIST_FIELDS);
}

export function getOwnPosts(ownerId) {
  return findPosts(ownPostsFilter(ownerId), FULL_POST_FIELDS);
}

export function getPendingPosts() {
  return findPosts(PENDING_POSTS_FILTER, FULL_POST_FIELDS);
}

// How many posts await approval: of this owner and of all accounts together.
export async function countPendingPosts(ownerId) {
  await connectToDB();
  const [own, total] = await Promise.all([
    Post.countDocuments(ownPendingPostsFilter(ownerId)),
    Post.countDocuments(PENDING_POSTS_FILTER),
  ]);
  return { own, total };
}

// cache: generateMetadata and the page read the same post once per request
export const getPublicPost = cache(async (slug) => {
  await connectToDB();
  const post = await Post.findOne(publicPostFilter(slug)).select(FULL_POST_FIELDS).lean();
  return post ? toPlainPost(post) : null;
});
