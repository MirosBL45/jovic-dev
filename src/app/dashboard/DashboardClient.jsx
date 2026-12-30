"use client";

// react/next stuff
import useSWR from "swr";
import { signOut, useSession } from "next-auth/react";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

// components
import Popup from "@/components/UIComponents/PopUp/PopUp";
import DeletePopUp from "@/components/UIComponents/PopUp/DeletePopUp";
// import ScrollButton from "@/components/UIComponents/ScrollButton/ScrollButton";
import OwnPosts from "@/components/PageComponents/dashboard/OwnPosts/OwnPosts";
import PostForm from "@/components/PageComponents/dashboard/PostForm/PostForm";
import { fetchOwnPosts } from "@/utils/fetchOwnPosts";
import { isSessionGone } from "@/utils/isSessionGone";
import { readErrorMessage } from "@/utils/readErrorMessage";
import { MESSAGES } from "@/utils/messages";

// style
import styles from "./page.module.css";

function headlineOf(editing, sending) {
  if (editing) {
    return sending ? "Saving changes..." : "Edit Post";
  }
  return sending ? "Sending This Post..." : "Add New Post";
}

// `user` comes from the session the server has already checked, so the dashboard works
// even when the browser can not load the session.
function DashboardClient({ user }) {
  const { status } = useSession();
  const router = useRouter();

  // the browser has no session: true once the server did not confirm that, so the dashboard stays open
  const [staysOpen, setStaysOpen] = useState(false);
  const checkingSession = status === "unauthenticated" && !staysOpen;

  // button sending text
  const [buttonSend, setButtonSend] = useState(false);

  // the post being edited in the form, or null while the form makes a new post
  const [editingPost, setEditingPost] = useState(null);
  const headerRef = useRef(null);

  // PopUp model deleting post
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [slugToDelete, setSlugToDelete] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // a session from before ownerId existed: the API answers 401, so the user has to log in again
  const oldSession = !user?.ownerId;

  // catch data of posts
  const { data, mutate, error, isLoading } = useSWR(
    checkingSession || oldSession ? null : "/api/posts?mine=1",
    fetchOwnPosts
  );

  // While the dashboard stays open without a session, only the list can tell that the login has expired.
  // In other cases the effect below opens the login page by itself, and the popup would only flash.
  const sessionExpired = oldSession || (staysOpen && error?.status === 401);

  // The login page opens only when the server confirms that the session is gone. After a failed
  // request it would see a logged in user and send them back here, again and again.
  useEffect(() => {
    if (status !== "unauthenticated") {
      return;
    }

    let active = true;
    isSessionGone().then((gone) => {
      if (!active) {
        return;
      }
      if (gone) {
        router.push("/dashboard/login");
      } else {
        setStaysOpen(true);
      }
    });

    return () => {
      active = false;
    };
  }, [status, router]);

  // the form fills with the post, so the page goes up to it
  function handleEdit(post) {
    setEditingPost(post);
    headerRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  async function handleDelete(slug) {
    setSlugToDelete(slug);
    setShowConfirmation(true);
  }

  async function confirmDelete() {
    try {
      const res = await fetch(`/api/posts/${slugToDelete}`, {
        method: "DELETE",
      });

      if (!res.ok) {
        setErrorMessage(await readErrorMessage(res, MESSAGES.POST_NOT_DELETED));
        return;
      }

      // a deleted post can not be edited any more
      if (editingPost?.slug === slugToDelete) {
        setEditingPost(null);
      }
      // it reloads page, so we can see it after deleting post
      mutate();
    } catch (error) {
      console.log(error);
      setErrorMessage(MESSAGES.POST_NOT_DELETED);
    } finally {
      // reset fields
      setSlugToDelete("");
      setShowConfirmation(false);
    }
  }

  function cancelDelete() {
    // reset fields
    setSlugToDelete("");
    setShowConfirmation(false);
  }

  return (
    <>
      <header className="layoutContainerAll" ref={headerRef}>
        <h1 className={styles.headline}>{headlineOf(Boolean(editingPost), buttonSend)}</h1>
      </header>
      <main className={styles.container}>
        <OwnPosts
          posts={data}
          isLoading={isLoading || checkingSession}
          notLoaded={Boolean(error) && !data}
          editingSlug={editingPost?.slug}
          disabled={buttonSend}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
        {/* a new key starts the form again, with the values of the post or empty */}
        <PostForm
          key={editingPost?._id ?? "new"}
          post={editingPost}
          sending={buttonSend}
          setSending={setButtonSend}
          user={user}
          onSaved={mutate}
          onCancel={() => setEditingPost(null)}
        />
      </main>
      {/* <ScrollButton /> */}
      {showConfirmation && (
        <DeletePopUp cancelDelete={cancelDelete} confirmDelete={confirmDelete} />
      )}
      {errorMessage && (
        <Popup
          message={errorMessage}
          onClose={() => setErrorMessage("")}
          showPopup={Boolean(errorMessage)}
        />
      )}
      {sessionExpired && (
        <Popup
          message={MESSAGES.SESSION_EXPIRED}
          onClose={() => signOut({ callbackUrl: "/dashboard/login" })}
          showPopup={sessionExpired}
        />
      )}
    </>
  );
}

export default DashboardClient;
