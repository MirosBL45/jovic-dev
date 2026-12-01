// components
import { validatePost, validatePostUpdate } from "@/utils/postValidation";
import { readErrorMessage } from "@/utils/readErrorMessage";
import { MESSAGES } from "@/utils/messages";
import { sendPendingPostEmail } from "@/utils/pendingPostEmail";

// Sends a new post (POST) or the changes of an edited post (PUT). Both return true when the server saved it.
function useSavePost({ post, user, setSending, setErrorMessage, onSaved }) {
  const editing = Boolean(post);

  function stopWithError(message) {
    setErrorMessage(message);
    setSending(false);
    return false;
  }

  // the server decides if the post waits for approval; then the owner of the site gets an email
  async function notifyIfPending(res, title) {
    const saved = await res.json().catch(() => ({}));
    if (saved.approved === false) {
      sendPendingPostEmail({
        title,
        username: user?.name,
        slug: saved.slug,
        email: user?.email,
        edited: editing,
      });
    }
  }

  async function createPost(newPost) {
    // the same rules as on the server; the server checks again and decides the final slug
    const validationError = validatePost(newPost);
    if (validationError) {
      return stopWithError(validationError);
    }

    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        body: JSON.stringify(newPost),
      });

      if (!res.ok) {
        return stopWithError(await readErrorMessage(res, MESSAGES.POST_NOT_SAVED));
      }

      await notifyIfPending(res, newPost.title);

      // it reloads page, so we can see that new post which was created
      onSaved();
      setSending(false);
      return true;
    } catch (error) {
      console.log(error);
      return stopWithError(MESSAGES.POST_NOT_SAVED);
    }
  }

  async function saveChanges(changes) {
    // the same rules as on the server; the slug is not sent, it never changes
    const validationError = validatePostUpdate(changes);
    if (validationError) {
      return stopWithError(validationError);
    }

    try {
      const res = await fetch(`/api/posts/${post.slug}`, {
        method: "PUT",
        body: JSON.stringify(changes),
      });

      if (!res.ok) {
        return stopWithError(await readErrorMessage(res, MESSAGES.POST_NOT_UPDATED));
      }

      await notifyIfPending(res, changes.title);

      // reloads the posts, so the list shows the changes and the awaiting approval label
      onSaved();
      setSending(false);
      return true;
    } catch (error) {
      console.log(error);
      return stopWithError(MESSAGES.POST_NOT_UPDATED);
    }
  }

  return { createPost, saveChanges };
}

export default useSavePost;
