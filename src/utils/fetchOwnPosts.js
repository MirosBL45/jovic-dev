import { MESSAGES } from "./messages";

// The SWR fetcher for the posts of the logged in user. An answer with an error is thrown, so SWR
// keeps the list it already has. The status tells the dashboard when the login has expired (401).
export async function fetchOwnPosts(url) {
  const response = await fetch(url);
  if (!response.ok) {
    const error = new Error(MESSAGES.OWN_POSTS_NOT_LOADED);
    error.status = response.status;
    throw error;
  }
  return response.json();
}
