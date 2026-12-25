import { MESSAGES } from "./messages";
import { isAdmin } from "./ownerId";

// Registration is open and the database is small, so posts awaiting approval are limited:
// per account, and for all accounts together because one person can open many accounts.
export const MAX_OWN_PENDING_POSTS = 3;
export const MAX_TOTAL_PENDING_POSTS = 30;

// Owner id from the session, or null for a missing session or an old session without ownerId.
export function getOwnerId(session) {
  const ownerId = session?.user?.ownerId;
  return typeof ownerId === "string" && ownerId !== "" ? ownerId : null;
}

export function canCreatePost(session) {
  return getOwnerId(session) !== null;
}

export function canListOwnPosts(session) {
  return getOwnerId(session) !== null;
}

// The owner of the post or the admin may delete it.
export function canDeletePost(session, post, adminId) {
  const ownerId = getOwnerId(session);
  if (!ownerId || !post) {
    return false;
  }
  return post.ownerId === ownerId || isAdmin(ownerId, adminId);
}

// Only the owner of the post may edit it; the admin only approves or deletes the posts of others.
export function canEditPost(session, post) {
  const ownerId = getOwnerId(session);
  return Boolean(ownerId && post && post.ownerId === ownerId);
}

// Only the admin may see the posts awaiting approval and approve them.
export function canApprovePosts(session, adminId) {
  return isAdmin(getOwnerId(session), adminId);
}

// The admin's posts are published at once, everyone else's wait for approval.
export function isApprovedOnCreate(session, adminId) {
  return canApprovePosts(session, adminId);
}

// The message for a new post over a limit, or null when the post may be created.
// Posts that are published at once (the admin's) never wait, so they have no limit.
export function getPendingLimitError(session, adminId, { own, total }) {
  if (isApprovedOnCreate(session, adminId)) {
    return null;
  }
  if (own >= MAX_OWN_PENDING_POSTS) {
    return MESSAGES.OWN_PENDING_LIMIT;
  }
  if (total >= MAX_TOTAL_PENDING_POSTS) {
    return MESSAGES.TOTAL_PENDING_LIMIT;
  }
  return null;
}

// After an edit the admin's post stays published, everyone else's waits for approval again.
export function isApprovedOnUpdate(session, adminId) {
  return canApprovePosts(session, adminId);
}
