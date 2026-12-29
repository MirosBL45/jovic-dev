// useSession reports "unauthenticated" also when the request for the session only failed.
// Asks the server once more and returns true only when it confirms that nobody is logged in.
export async function isSessionGone() {
  try {
    const response = await fetch("/api/auth/session");
    if (!response.ok) {
      return false;
    }
    const session = await response.json();
    return !session?.user;
  } catch {
    return false;
  }
}
