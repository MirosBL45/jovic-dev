import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// The small logo is the same mark as the old favicon; the icons are made from it.
const SOURCE = path.join("public", "small-logo-svg-Miroslav-Jovic-Frontend-Developer.svg");
const APP_DIR = path.join("src", "app");

const FAVICON_SIZES = [16, 32, 48];
const ICON_SIZE = 192;
const APPLE_ICON_SIZE = 180;
// iOS shows a transparent icon on black, so the apple icon gets the dark color of the site
const APPLE_ICON_BACKGROUND = "#02000f";
const APPLE_ICON_PADDING = 0.15;

// Builds an .ico file that holds PNG images ({ size, png }), the format every browser reads.
export function buildIco(images) {
  const HEADER_SIZE = 6;
  const ENTRY_SIZE = 16;
  const header = Buffer.alloc(HEADER_SIZE);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // 1 = icon
  header.writeUInt16LE(images.length, 4);

  let offset = HEADER_SIZE + ENTRY_SIZE * images.length;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(ENTRY_SIZE);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width, 0 means 256
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // no color palette
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // color planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });

  return Buffer.concat([header, ...entries, ...images.map(({ png }) => png)]);
}

async function main() {
  const { default: sharp } = await import("sharp");
  const svg = readFileSync(SOURCE);
  const renderPng = (size) => sharp(svg, { density: 1200 }).resize(size, size).png().toBuffer();

  const faviconImages = await Promise.all(
    FAVICON_SIZES.map(async (size) => ({ size, png: await renderPng(size) }))
  );
  writeFileSync(path.join(APP_DIR, "favicon.ico"), buildIco(faviconImages));

  writeFileSync(path.join(APP_DIR, "icon.png"), await renderPng(ICON_SIZE));

  const logoSize = Math.round(APPLE_ICON_SIZE * (1 - APPLE_ICON_PADDING * 2));
  const padding = Math.floor((APPLE_ICON_SIZE - logoSize) / 2);
  const appleIcon = await sharp(await renderPng(logoSize))
    .extend({
      top: padding,
      bottom: APPLE_ICON_SIZE - logoSize - padding,
      left: padding,
      right: APPLE_ICON_SIZE - logoSize - padding,
      background: APPLE_ICON_BACKGROUND,
    })
    .flatten({ background: APPLE_ICON_BACKGROUND })
    .png()
    .toBuffer();
  writeFileSync(path.join(APP_DIR, "apple-icon.png"), appleIcon);

  console.log(
    `Icons written to ${APP_DIR}: favicon.ico (${FAVICON_SIZES.join(", ")}), icon.png (${ICON_SIZE}), apple-icon.png (${APPLE_ICON_SIZE})`
  );
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
