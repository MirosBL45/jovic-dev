import { beforeEach, describe, expect, it, vi } from "vitest";

const { find, findOne, countDocuments, connectToDB } = vi.hoisted(() => ({
  find: vi.fn(),
  findOne: vi.fn(),
  countDocuments: vi.fn(),
  connectToDB: vi.fn(),
}));

vi.mock("@/utils/db", () => ({ default: connectToDB }));
vi.mock("@/models/Post", () => ({ default: { find, findOne, countDocuments } }));

import {
  BLOG_LIST_FIELDS,
  FULL_POST_FIELDS,
  countPendingPosts,
  getOwnPosts,
  getPendingPosts,
  getPublicPost,
  getPublicPostImage,
  getPublicPosts,
  toPlainPost,
} from "./postsData";
import { PENDING_POSTS_FILTER, PUBLIC_POSTS_FILTER } from "./postApproval";

// Post.find(filter).select(fields).lean() resolves to the given documents
function mockQuery(method, documents) {
  const select = vi.fn(() => ({ lean: vi.fn().mockResolvedValue(documents) }));
  method.mockReturnValue({ select });
  return select;
}

const objectId = { toString: () => "65a1b2c3d4e5f60718293a4b" };
const createdAt = new Date("2026-11-27T19:13:00.000Z");
const updatedAt = new Date("2026-11-28T10:00:00.000Z");

describe("toPlainPost", () => {
  it("turns the id and the dates into the strings the API sent as JSON", () => {
    const post = toPlainPost({ _id: objectId, title: "A", createdAt, updatedAt });

    expect(post).toEqual({
      _id: "65a1b2c3d4e5f60718293a4b",
      title: "A",
      createdAt: "2026-11-27T19:13:00.000Z",
      updatedAt: "2026-11-28T10:00:00.000Z",
    });
  });

  it("leaves out dates that were not selected", () => {
    expect(toPlainPost({ _id: objectId, slug: "a" })).toEqual({
      _id: "65a1b2c3d4e5f60718293a4b",
      slug: "a",
    });
  });
});

describe("field lists", () => {
  it("the blog list reads only what a card shows", () => {
    expect(BLOG_LIST_FIELDS.split(" ").sort()).toEqual(
      ["_id", "createdAt", "description1", "slug", "title", "updatedAt"].sort()
    );
  });

  it("a whole post never includes ownerId", () => {
    expect(FULL_POST_FIELDS).toBe("-ownerId");
  });
});

describe("post lists", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("getPublicPosts reads approved posts with the card fields and the address of the image", async () => {
    const select = mockQuery(find, [{ _id: objectId, slug: "a", createdAt, updatedAt }]);

    const posts = await getPublicPosts();

    expect(connectToDB).toHaveBeenCalled();
    expect(find).toHaveBeenCalledWith(PUBLIC_POSTS_FILTER);
    expect(select).toHaveBeenCalledWith(BLOG_LIST_FIELDS);
    expect(posts).toEqual([
      {
        _id: "65a1b2c3d4e5f60718293a4b",
        slug: "a",
        createdAt: "2026-11-27T19:13:00.000Z",
        updatedAt: "2026-11-28T10:00:00.000Z",
        image: `/api/posts/a/image/${updatedAt.getTime()}`,
      },
    ]);
  });

  it("getOwnPosts reads every post of the owner, without ownerId", async () => {
    const select = mockQuery(find, []);

    await getOwnPosts("google:123");

    expect(find).toHaveBeenCalledWith({ ownerId: "google:123" });
    expect(select).toHaveBeenCalledWith(FULL_POST_FIELDS);
  });

  it("getPendingPosts reads posts awaiting approval, without ownerId", async () => {
    const select = mockQuery(find, []);

    await getPendingPosts();

    expect(find).toHaveBeenCalledWith(PENDING_POSTS_FILTER);
    expect(select).toHaveBeenCalledWith(FULL_POST_FIELDS);
  });
});

describe("countPendingPosts", () => {
  it("counts the posts awaiting approval of the owner and of all accounts", async () => {
    vi.clearAllMocks();
    countDocuments.mockImplementation(async (filter) => (filter.ownerId ? 2 : 7));

    expect(await countPendingPosts("google:123")).toEqual({ own: 2, total: 7 });
    expect(connectToDB).toHaveBeenCalled();
    expect(countDocuments).toHaveBeenCalledWith({
      ownerId: "google:123",
      approved: { $ne: true },
    });
    expect(countDocuments).toHaveBeenCalledWith(PENDING_POSTS_FILTER);
  });
});

describe("getPublicPost", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reads an approved post by slug, without ownerId", async () => {
    const select = mockQuery(findOne, { _id: objectId, slug: "my-post", createdAt });

    const post = await getPublicPost("my-post");

    expect(findOne).toHaveBeenCalledWith({ slug: "my-post", approved: true });
    expect(select).toHaveBeenCalledWith(FULL_POST_FIELDS);
    expect(post).toEqual({
      _id: "65a1b2c3d4e5f60718293a4b",
      slug: "my-post",
      createdAt: "2026-11-27T19:13:00.000Z",
    });
  });

  it("returns null when there is no such approved post", async () => {
    mockQuery(findOne, null);

    expect(await getPublicPost("missing")).toBeNull();
  });
});

describe("getPublicPostImage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("reads only the image of an approved post in that version", async () => {
    const select = mockQuery(findOne, { _id: objectId, image: "data:image/png;base64,AA==" });

    const image = await getPublicPostImage("my-post", updatedAt);

    expect(connectToDB).toHaveBeenCalled();
    expect(findOne).toHaveBeenCalledWith({ slug: "my-post", approved: true, updatedAt });
    expect(select).toHaveBeenCalledWith("image");
    expect(image).toBe("data:image/png;base64,AA==");
  });

  it("returns null when there is no such post", async () => {
    mockQuery(findOne, null);

    expect(await getPublicPostImage("missing", updatedAt)).toBeNull();
  });
});
