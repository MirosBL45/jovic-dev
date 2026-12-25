import { isInputLengthValid } from "./GeneralFunctions";

// Used by the dashboard (browser) and by the API (server), so the rules cannot drift apart.

export const MAX_IMAGE_BYTES = 1024 * 1024;

export const POST_TEXT_FIELDS = [
  { name: "title", label: "Main Title", min: 2, max: 75 },
  { name: "headline1", label: "Headline 1", min: 2, max: 35 },
  { name: "description1", label: "Description 1", min: 2, max: 135 },
  { name: "content1", label: "Content 1", min: 2, max: 2000 },
  { name: "headline2", label: "Headline 2", min: 2, max: 35 },
  { name: "description2", label: "Description 2", min: 2, max: 135 },
  { name: "content2", label: "Content 2", min: 2, max: 2000 },
  { name: "slug", label: "Slug", min: 2, max: 35 },
];

export const POST_IMAGE_FIELDS = [
  { name: "image", label: "The first image" },
  { name: "imagesecond", label: "The second image" },
];

// The slug never changes after the post is created, so an edit has no slug.
export const POST_UPDATE_TEXT_FIELDS = POST_TEXT_FIELDS.filter((field) => field.name !== "slug");

const POST_FIELD_NAMES = [...POST_TEXT_FIELDS, ...POST_IMAGE_FIELDS].map((field) => field.name);

// groups: the type of the image and its base64 content
export const IMAGE_DATA_URL = /^data:(image\/(?:png|jpeg|webp|gif));base64,([A-Za-z0-9+/]*={0,2})$/;

export const ALL_FIELDS_REQUIRED = "All fields are required.";

// Only the fields of a post are taken from the request body, everything else is ignored.
export function pickPostFields(body) {
  const source = body && typeof body === "object" ? body : {};
  return Object.fromEntries(POST_FIELD_NAMES.map((name) => [name, source[name]]));
}

export function getBase64DecodedSize(base64) {
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

function validateImage(value, label) {
  const match = IMAGE_DATA_URL.exec(value);
  if (!match) {
    return `${label} must be a PNG, JPEG, WebP or GIF image.`;
  }
  if (getBase64DecodedSize(match[2]) > MAX_IMAGE_BYTES) {
    return `${label} is too large. Please select an image smaller than 1MB.`;
  }
  return null;
}

function isFilledString(value) {
  return typeof value === "string" && value.trim() !== "";
}

function validateTextLengths(fields, textFields) {
  for (const { name, label, min, max } of textFields) {
    if (!isInputLengthValid(fields[name], min, max)) {
      return `${label} must be ${min}–${max} characters.`;
    }
  }
  return null;
}

// Checks only the images that are in `fields`.
function validateImages(fields) {
  for (const { name, label } of POST_IMAGE_FIELDS) {
    if (name in fields) {
      const imageError = validateImage(fields[name], label);
      if (imageError) {
        return imageError;
      }
    }
  }
  return null;
}

// Returns null for a valid post, otherwise the message to show to the user.
export function validatePost(post) {
  const fields = pickPostFields(post);

  if (!POST_FIELD_NAMES.every((name) => isFilledString(fields[name]))) {
    return ALL_FIELDS_REQUIRED;
  }

  return validateTextLengths(fields, POST_TEXT_FIELDS) ?? validateImages(fields);
}

// An image that is missing or empty is not sent, so the post keeps its current image.
function isImageSent(value) {
  return value !== undefined && value !== null && value !== "";
}

// The fields an edit may change: never the slug, and an image only when a new one is sent.
export function pickPostUpdateFields(body) {
  const source = body && typeof body === "object" ? body : {};
  const fields = Object.fromEntries(
    POST_UPDATE_TEXT_FIELDS.map(({ name }) => [name, source[name]])
  );
  for (const { name } of POST_IMAGE_FIELDS) {
    if (isImageSent(source[name])) {
      fields[name] = source[name];
    }
  }
  return fields;
}

// The same rules as validatePost, but without the slug and with optional images.
export function validatePostUpdate(update) {
  const fields = pickPostUpdateFields(update);

  if (!POST_UPDATE_TEXT_FIELDS.every(({ name }) => isFilledString(fields[name]))) {
    return ALL_FIELDS_REQUIRED;
  }

  return validateTextLengths(fields, POST_UPDATE_TEXT_FIELDS) ?? validateImages(fields);
}
