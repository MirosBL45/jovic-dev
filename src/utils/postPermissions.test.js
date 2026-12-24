import { describe, expect, it } from "vitest";
import { MESSAGES } from "./messages";
import {
  MAX_OWN_PENDING_POSTS,
  MAX_TOTAL_PENDING_POSTS,
  canApprovePosts,
  canCreatePost,
  canDeletePost,
  canEditPost,
  canListOwnPosts,
  getOwnerId,
  getPendingLimitError,
  isApprovedOnCreate,
  isApprovedOnUpdate,
} from "./postPermissions";

const ADMIN_ID = "google:admin";
const sessionOf = (ownerId) => ({ user: { name: "Someone", ownerId } });

describe("getOwnerId", () => {
  it("returns the owner id from the session", () => {
    expect(getOwnerId(sessionOf("credentials:1"))).toBe("credentials:1");
  });

  it("returns null without a session or for an old session without ownerId", () => {
    expect(getOwnerId(null)).toBeNull();
    expect(getOwnerId({})).toBeNull();
    expect(getOwnerId({ user: { name: "Old session" } })).toBeNull();
    expect(getOwnerId(sessionOf(""))).toBeNull();
    expect(getOwnerId(sessionOf({ $ne: null }))).toBeNull();
  });
});

describe("canCreatePost and canListOwnPosts", () => {
  it("allow a logged in user with ownerId", () => {
    expect(canCreatePost(sessionOf("credentials:1"))).toBe(true);
    expect(canListOwnPosts(sessionOf("google:2"))).toBe(true);
  });

  it("deny without a session or without ownerId", () => {
    expect(canCreatePost(null)).toBe(false);
    expect(canCreatePost({ user: { name: "Old session" } })).toBe(false);
    expect(canListOwnPosts(null)).toBe(false);
    expect(canListOwnPosts({ user: { name: "Old session" } })).toBe(false);
  });
});

describe("canDeletePost", () => {
  const post = { ownerId: "credentials:1" };

  it("allows the owner of the post", () => {
    expect(canDeletePost(sessionOf("credentials:1"), post, ADMIN_ID)).toBe(true);
  });

  it("allows the admin to delete any post", () => {
    expect(canDeletePost(sessionOf(ADMIN_ID), post, ADMIN_ID)).toBe(true);
  });

  it("denies another user", () => {
    expect(canDeletePost(sessionOf("credentials:2"), post, ADMIN_ID)).toBe(false);
  });

  it("denies without a session or without ownerId", () => {
    expect(canDeletePost(null, post, ADMIN_ID)).toBe(false);
    expect(canDeletePost({ user: { name: "Old session" } }, post, ADMIN_ID)).toBe(false);
  });

  it("denies when the post has no ownerId and ADMIN_ID is not set", () => {
    expect(canDeletePost(sessionOf("credentials:1"), {}, ADMIN_ID)).toBe(false);
    expect(canDeletePost(sessionOf("credentials:1"), {}, undefined)).toBe(false);
  });

  it("denies when the post is missing", () => {
    expect(canDeletePost(sessionOf(ADMIN_ID), null, ADMIN_ID)).toBe(false);
  });
});

describe("canEditPost", () => {
  const post = { ownerId: "credentials:1" };

  it("allows the owner of the post", () => {
    expect(canEditPost(sessionOf("credentials:1"), post)).toBe(true);
  });

  it("denies the admin for a post of someone else", () => {
    expect(canEditPost(sessionOf(ADMIN_ID), post)).toBe(false);
  });

  it("allows the admin for his own post", () => {
    expect(canEditPost(sessionOf(ADMIN_ID), { ownerId: ADMIN_ID })).toBe(true);
  });

  it("denies another user", () => {
    expect(canEditPost(sessionOf("credentials:2"), post)).toBe(false);
  });

  it("denies without a session or without ownerId", () => {
    expect(canEditPost(null, post)).toBe(false);
    expect(canEditPost({ user: { name: "Old session" } }, post)).toBe(false);
  });

  it("denies when the post is missing or has no ownerId", () => {
    expect(canEditPost(sessionOf("credentials:1"), null)).toBe(false);
    expect(canEditPost(sessionOf("credentials:1"), {})).toBe(false);
  });
});

describe("canApprovePosts", () => {
  it("allows the admin", () => {
    expect(canApprovePosts(sessionOf(ADMIN_ID), ADMIN_ID)).toBe(true);
  });

  it("denies a user who is not the admin", () => {
    expect(canApprovePosts(sessionOf("credentials:1"), ADMIN_ID)).toBe(false);
    expect(canApprovePosts(sessionOf("google:2"), ADMIN_ID)).toBe(false);
  });

  it("denies without a session or without ownerId", () => {
    expect(canApprovePosts(null, ADMIN_ID)).toBe(false);
    expect(canApprovePosts({ user: { name: "Old session" } }, ADMIN_ID)).toBe(false);
  });

  it("denies everyone when ADMIN_ID is not set", () => {
    expect(canApprovePosts(sessionOf(ADMIN_ID), undefined)).toBe(false);
    expect(canApprovePosts(sessionOf(""), "")).toBe(false);
  });
});

describe("isApprovedOnCreate", () => {
  it("is true for a post of the admin", () => {
    expect(isApprovedOnCreate(sessionOf(ADMIN_ID), ADMIN_ID)).toBe(true);
  });

  it("is false for a post of anyone else", () => {
    expect(isApprovedOnCreate(sessionOf("credentials:1"), ADMIN_ID)).toBe(false);
    expect(isApprovedOnCreate(sessionOf(ADMIN_ID), undefined)).toBe(false);
  });
});

describe("getPendingLimitError", () => {
  const user = sessionOf("credentials:1");
  const belowOwn = MAX_OWN_PENDING_POSTS - 1;
  const belowTotal = MAX_TOTAL_PENDING_POSTS - 1;

  it("allows a user below both limits", () => {
    expect(getPendingLimitError(user, ADMIN_ID, { own: 0, total: 0 })).toBeNull();
    expect(getPendingLimitError(user, ADMIN_ID, { own: belowOwn, total: belowTotal })).toBeNull();
  });

  it("stops a user at or over the limit per account", () => {
    for (const own of [MAX_OWN_PENDING_POSTS, MAX_OWN_PENDING_POSTS + 1]) {
      expect(getPendingLimitError(user, ADMIN_ID, { own, total: own })).toBe(
        MESSAGES.OWN_PENDING_LIMIT
      );
    }
  });

  it("stops a user at the limit for all accounts", () => {
    expect(getPendingLimitError(user, ADMIN_ID, { own: 0, total: MAX_TOTAL_PENDING_POSTS })).toBe(
      MESSAGES.TOTAL_PENDING_LIMIT
    );
  });

  it("the own limit wins, because the user can do something about it", () => {
    const counts = { own: MAX_OWN_PENDING_POSTS, total: MAX_TOTAL_PENDING_POSTS };
    expect(getPendingLimitError(user, ADMIN_ID, counts)).toBe(MESSAGES.OWN_PENDING_LIMIT);
  });

  it("never stops the admin", () => {
    expect(
      getPendingLimitError(sessionOf(ADMIN_ID), ADMIN_ID, { own: 100, total: 100 })
    ).toBeNull();
  });

  it("limits a missing session and a missing ADMIN_ID like any other user", () => {
    const counts = { own: MAX_OWN_PENDING_POSTS, total: MAX_OWN_PENDING_POSTS };
    expect(getPendingLimitError(null, ADMIN_ID, counts)).toBe(MESSAGES.OWN_PENDING_LIMIT);
    expect(getPendingLimitError(sessionOf(ADMIN_ID), undefined, counts)).toBe(
      MESSAGES.OWN_PENDING_LIMIT
    );
  });

  it("the message names the real limit", () => {
    expect(MESSAGES.OWN_PENDING_LIMIT).toContain(` ${MAX_OWN_PENDING_POSTS} posts `);
  });
});

describe("isApprovedOnUpdate", () => {
  it("keeps an edited post of the admin published", () => {
    expect(isApprovedOnUpdate(sessionOf(ADMIN_ID), ADMIN_ID)).toBe(true);
  });

  it("sends an edited post of anyone else back to approval", () => {
    expect(isApprovedOnUpdate(sessionOf("credentials:1"), ADMIN_ID)).toBe(false);
    expect(isApprovedOnUpdate(sessionOf("google:2"), ADMIN_ID)).toBe(false);
    expect(isApprovedOnUpdate(sessionOf(ADMIN_ID), undefined)).toBe(false);
  });
});
