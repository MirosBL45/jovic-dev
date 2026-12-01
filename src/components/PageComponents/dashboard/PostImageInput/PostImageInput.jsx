"use client";

// react/next stuff
import Image from "next/image";

// components
import { MAX_IMAGE_BYTES } from "@/utils/postValidation";

// style
import styles from "./PostImageInput.module.css";

// icons
import { IoImageOutline } from "react-icons/io5";

// One image of the post: reads the file as base64 and shows it. `image` is the image shown now,
// the new one or, while editing, the current image of the post.
function PostImageInput({ id, emptyText, image, required, disabled, onImage, onTooLarge }) {
  function convertToBase64(e) {
    const file = e.target.files[0];
    // the file dialog was closed without a file
    if (!file) {
      return;
    }

    // check file size
    if (file.size > MAX_IMAGE_BYTES) {
      onTooLarge();
      e.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      onImage(reader.result);
    };
    reader.onerror = (err) => {
      console.log("Error with image: ", err);
    };
  }

  return (
    <div className={styles.forImage}>
      <p>{!image ? emptyText : "Image added"}</p>
      <div className={styles.labelDiv}>
        <label htmlFor={id}>
          {!image ? "Add image" : "Change image"}
          <IoImageOutline />
        </label>
        <input
          id={id}
          type="file"
          accept="image/*"
          onChange={convertToBase64}
          required={required}
          disabled={disabled}
        />
      </div>
      {image && (
        <div className={styles.renderedImage}>
          <Image
            src={image}
            alt="Miroslav Jovic Frontend Developer"
            title="Miroslav Jovic Frontend Developer"
            width={0}
            height={0}
            sizes="100vw"
          />
        </div>
      )}
    </div>
  );
}

export default PostImageInput;
