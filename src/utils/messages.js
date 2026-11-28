// Texts shown to the user. Shared by the browser and the server, so both always show the same text.
export const MESSAGES = {
  LOGIN_ERROR: "Wrong email or password.",
  ACCOUNT_EXISTS: "An account with this name or email already exists.",
  REGISTER_FAILED: "Something went wrong, there is an error",
  SESSION_EXPIRED: "Your session has expired. Please log in again.",
  POST_NOT_SAVED: "Something went wrong. Your post was not saved.",
  POST_NOT_DELETED: "Something went wrong. The post was not deleted.",
  POST_NOT_FOUND: "This post does not exist.",
  DELETE_FORBIDDEN: "You can only delete your own posts.",
  EDIT_FORBIDDEN: "You can only edit your own posts.",
  POST_NOT_UPDATED: "Something went wrong. Your changes were not saved.",
  ADMIN_ONLY: "Only the admin can do this.",
  APPROVE_INVALID: "Only { approved: true } can be sent.",
  POST_NOT_APPROVED: "Something went wrong. The post was not approved.",
  PENDING_NOT_LOADED: "Something went wrong. Posts awaiting approval were not loaded.",
};
