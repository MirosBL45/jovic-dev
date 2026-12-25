import { describe, expect, it } from "vitest";
import {
  PENDING_POSTS_FILTER,
  PUBLIC_POSTS_FILTER,
  isApprovalBody,
  isEditedPost,
  ownPendingPostsFilter,
  ownPostsFilter,
  publicPostFilter,
  readListKind,
} from "./postApproval";

const paramsOf = (query) => new URLSearchParams(query);

describe("list filters", () => {
  it("the public list shows only approved posts", () => {
    expect(PUBLIC_POSTS_FILTER).toEqual({ approved: true });
  });

  it("the pending list shows every post that is not approved", () => {
    expect(PENDING_POSTS_FILTER).toEqual({ approved: { $ne: true } });
  });

  it("the own list shows all posts of the owner, approved or not", () => {
    expect(ownPostsFilter("credentials:1")).toEqual({ ownerId: "credentials:1" });
  });

  it("the own pending filter matches only the owner's posts that are not approved", () => {
    expect(ownPendingPostsFilter("credentials:1")).toEqual({
      ownerId: "credentials:1",
      approved: { $ne: true },
    });
  });

  it("one public post must be approved", () => {
    expect(publicPostFilter("my-post")).toEqual({ slug: "my-post", approved: true });
  });
});

describe("isEditedPost", () => {
  const createdAt = "2026-11-28T10:00:00.000Z";

  it("is false for a post that did not change after it was created", () => {
    expect(isEditedPost({ createdAt, updatedAt: createdAt })).toBe(false);
  });

  it("is true for a post that changed after it was created", () => {
    expect(isEditedPost({ createdAt, updatedAt: "2026-11-28T10:05:00.000Z" })).toBe(true);
  });

  it("is false when a date is missing or not a date", () => {
    expect(isEditedPost({ createdAt })).toBe(false);
    expect(isEditedPost({ updatedAt: createdAt })).toBe(false);
    expect(isEditedPost({ createdAt: "x", updatedAt: "y" })).toBe(false);
    expect(isEditedPost(null)).toBe(false);
  });
});

describe("readListKind", () => {
  it("is public without query", () => {
    expect(readListKind(paramsOf(""))).toBe("public");
    expect(readListKind(paramsOf("mine=0&pending=true"))).toBe("public");
  });

  it("reads mine and pending", () => {
    expect(readListKind(paramsOf("mine=1"))).toBe("mine");
    expect(readListKind(paramsOf("pending=1"))).toBe("pending");
  });

  it("pending wins over mine", () => {
    expect(readListKind(paramsOf("mine=1&pending=1"))).toBe("pending");
  });
});

describe("isApprovalBody", () => {
  it("accepts only { approved: true }", () => {
    expect(isApprovalBody({ approved: true })).toBe(true);
  });

  it("rejects other values of approved", () => {
    expect(isApprovalBody({ approved: false })).toBe(false);
    expect(isApprovalBody({ approved: "true" })).toBe(false);
    expect(isApprovalBody({})).toBe(false);
  });

  it("rejects other fields next to approved", () => {
    expect(isApprovalBody({ approved: true, title: "New title" })).toBe(false);
    expect(isApprovalBody({ approved: true, ownerId: "google:1" })).toBe(false);
  });

  it("rejects a body that is not an object", () => {
    expect(isApprovalBody(null)).toBe(false);
    expect(isApprovalBody(true)).toBe(false);
    expect(isApprovalBody([true])).toBe(false);
    expect(isApprovalBody("approved")).toBe(false);
  });
});
