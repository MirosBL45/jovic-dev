"use client";

// react/next stuff
import { useState } from "react";

// components
import ClickButton from "@/components/CustomInputs/Buttons/ClickButton";
import Popup from "@/components/UIComponents/PopUp/PopUp";
import PostFormPart from "./PostFormPart";
import useSavePost from "./useSavePost";
import { areAllFieldsFilled } from "@/utils/GeneralFunctions";

// style
import styles from "./PostForm.module.css";

function submitTextOf(editing, sending) {
  if (editing) {
    return sending ? "Saving changes..." : "Save changes";
  }
  return sending ? "Sending This Post..." : "Send New Post";
}

// The same form makes a new post and edits one. While editing, `post` is the post being edited:
// the fields start with its values, the slug is locked and the current images stay if no new ones are chosen.
function PostForm({ post, sending, setSending, user, onSaved, onCancel }) {
  const editing = Boolean(post);
  const submitText = submitTextOf(editing, sending);

  // PopUp models for loading images
  const [popupMessage1, setPopupMessage1] = useState(false);
  const [popupMessage2, setPopupMessage2] = useState(false);
  const [popupMessageEmpty, setPopupMessageEmpty] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  function handleClose() {
    setPopupMessage1(false);
    setPopupMessage2(false);
    setPopupMessageEmpty(false);
    setErrorMessage("");
  }

  // for base64 image state
  // while editing, an empty one means: keep the current image of the post
  const [imageBase64, setImageBase64] = useState("");
  const [imageBase64second, setImageBase64second] = useState("");

  // to show uploaded image
  const [renderedImage1, setRenderedImage1] = useState(post?.image ?? "");
  const [renderedImage2, setRenderedImage2] = useState(post?.imagesecond ?? "");

  const { createPost, saveChanges } = useSavePost({
    post,
    user,
    setSending,
    setErrorMessage,
    onSaved,
  });

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;

    // We take all input elements from the form, except the last one which is the submit button
    const formFields = Array.from(e.target.elements).slice(0, -1);

    // only the required ones: Cancel is not a field, and while editing the images may stay as they are
    if (!areAllFieldsFilled(formFields.filter((field) => field.required))) {
      setPopupMessageEmpty(true);
      return;
    }

    setSending(true);

    const title = e.target[0].value;
    const headline1 = e.target[1].value;
    const description1 = e.target[2].value;
    const content1 = e.target[3].value;
    const image = imageBase64;
    const headline2 = e.target[5].value;
    const description2 = e.target[6].value;
    const content2 = e.target[7].value;
    const imagesecond = imageBase64second;

    const fields = { title, headline1, description1, content1, headline2, description2, content2 };

    if (editing) {
      // a new image is sent only when one was chosen
      const saved = await saveChanges({
        ...fields,
        ...(image && { image }),
        ...(imagesecond && { imagesecond }),
      });
      // back to making a new post
      if (saved) {
        onCancel();
      }
      return;
    }

    let slug = e.target[9].value.replace(/\s+/g, "-");

    slug = slug.toLowerCase();

    if (await createPost({ ...fields, image, imagesecond, slug })) {
      // reset fields
      form.reset();
      setImageBase64("");
      setImageBase64second("");
      setRenderedImage1("");
      setRenderedImage2("");
    }
  }

  return (
    <>
      <form className={styles.new} onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Main Title"
          pattern=".{2,75}"
          title="String with min length of 2 and max length of 75 characters, that is about 10 words"
          defaultValue={post?.title}
          required
          disabled={sending && true}
        />
        <PostFormPart
          number={1}
          values={
            post && {
              headline: post.headline1,
              description: post.description1,
              content: post.content1,
            }
          }
          imageText="Add first image for the post:"
          image={renderedImage1}
          editing={editing}
          disabled={sending}
          onImage={(base64) => {
            setImageBase64(base64);
            setRenderedImage1(base64);
          }}
          onTooLarge={() => setPopupMessage1(true)}
        />

        <PostFormPart
          number={2}
          values={
            post && {
              headline: post.headline2,
              description: post.description2,
              content: post.content2,
            }
          }
          imageText="Add second image for the post:"
          image={renderedImage2}
          editing={editing}
          disabled={sending}
          onImage={(base64) => {
            setImageBase64second(base64);
            setRenderedImage2(base64);
          }}
          onTooLarge={() => setPopupMessage2(true)}
        />

        <input
          type="text"
          placeholder="Slug of the post"
          pattern=".{2,35}"
          title={
            editing
              ? "The slug of a post never changes, so its links keep working"
              : "String with min length of 2 and max length of 35 characters, that is about 6 words"
          }
          defaultValue={post?.slug}
          readOnly={editing}
          required
          disabled={sending && true}
        />
        {editing ? (
          <div className={styles.buttons}>
            {/* Cancel comes first, because the submit button has to be the last element of the form */}
            <ClickButton type="button" title="Cancel" onClick={onCancel} disabled={sending}>
              Cancel
            </ClickButton>
            <ClickButton title={submitText} disabled={sending}>
              {submitText}
            </ClickButton>
          </div>
        ) : (
          <ClickButton title={submitText} disabled={sending}>
            {submitText}
          </ClickButton>
        )}
      </form>
      {popupMessage1 && (
        <Popup
          message="The first image is too large. Please select an image smaller than 1MB."
          onClose={handleClose}
          showPopup={popupMessage1}
        />
      )}
      {popupMessage2 && (
        <Popup
          message="The second image is too large. Please select an image smaller than 1MB."
          onClose={handleClose}
          showPopup={popupMessage2}
        />
      )}
      {popupMessageEmpty && (
        <Popup message="Fill all fileds!" onClose={handleClose} showPopup={popupMessageEmpty} />
      )}
      {errorMessage && (
        <Popup message={errorMessage} onClose={handleClose} showPopup={Boolean(errorMessage)} />
      )}
    </>
  );
}

export default PostForm;
