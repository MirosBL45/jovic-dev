"use client";

// react/next stuff
import Image from "next/image";

// components
import ClickButton from "@/components/CustomInputs/Buttons/ClickButton";
import { MESSAGES } from "@/utils/messages";

// style
import styles from "./OwnPosts.module.css";

// icons
import { IoCloseCircleOutline } from "react-icons/io5";

// The posts of the logged in user, with Edit and Delete on each one.
function OwnPosts({ posts, isLoading, notLoaded, editingSlug, disabled, onEdit, onDelete }) {
  return (
    <div className={styles.previousPosts}>
      <h3>
        Your {"<"}previous{">"} posts
      </h3>
      <aside className={styles.posts}>
        {notLoaded ? (
          <div className={styles.displayed}>{MESSAGES.OWN_POSTS_NOT_LOADED}</div>
        ) : isLoading ? (
          <p style={{ marginTop: "50px", fontSize: "25px" }}>
            We are loading your posts, they are heavy, think about it...
          </p>
        ) : posts && posts.length ? (
          posts.map((post) => (
            <div className={styles.post} key={post._id}>
              <div className={styles.imgContainer}>
                <Image
                  src={post.image}
                  alt={`${post.title} - Miroslav Jovic, Frontend Developer`}
                  title={`${post.title} - Miroslav Jovic, Frontend Developer`}
                  width={0}
                  height={0}
                  sizes="100vw"
                />
              </div>
              <h4>
                {post.title}
                {!post.approved && <span className={styles.awaiting}>Awaiting approval</span>}
              </h4>
              <ClickButton
                type="button"
                title="Edit this post"
                buttonStyle={`buttonTransparent ${styles.edit}`}
                onClick={() => onEdit(post)}
                disabled={disabled || editingSlug === post.slug}
              >
                Edit
              </ClickButton>
              <span
                onClick={() => onDelete(post.slug)}
                title="Delete this post?"
                className={styles.delete}
              >
                <IoCloseCircleOutline />
              </span>
            </div>
          ))
        ) : (
          <div className={styles.displayed}>
            When you make {"<"}your{">"} first {"["}post{"]"}, it will {"{"}appear{"}"} here.
          </div>
        )}
      </aside>
    </div>
  );
}

export default OwnPosts;
