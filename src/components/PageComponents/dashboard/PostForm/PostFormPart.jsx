"use client";

// components
import PostImageInput from "../PostImageInput/PostImageInput";

// One of the two parts of a post: headline, description, content and image.
// `values` are the current values while editing, otherwise the fields start empty.
function PostFormPart({
  number,
  values,
  imageText,
  image,
  editing,
  disabled,
  onImage,
  onTooLarge,
}) {
  return (
    <>
      <input
        type="text"
        placeholder={`Headline ${number}`}
        pattern=".{2,35}"
        title="String with min length of 2 and max length of 35 characters, that is about 6 words"
        defaultValue={values?.headline}
        required
        disabled={disabled && true}
      />
      <input
        type="text"
        placeholder={`Description ${number}`}
        pattern=".{2,135}"
        title="String with min length of 2 and max length of 135 characters, that is about 20 words"
        defaultValue={values?.description}
        required
        disabled={disabled && true}
      />
      <textarea
        placeholder={`Content ${number}`}
        cols="30"
        rows="10"
        pattern=".{2,2000}"
        title="String with min length of 2 and max length of 2000 characters, that is about 280 words"
        defaultValue={values?.content}
        required
        disabled={disabled && true}
      ></textarea>
      <PostImageInput
        id={`image-upload${number}`}
        emptyText={imageText}
        image={image}
        required={!editing}
        disabled={disabled}
        onImage={onImage}
        onTooLarge={onTooLarge}
      />
    </>
  );
}

export default PostFormPart;
