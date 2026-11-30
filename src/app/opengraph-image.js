import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { DEFAULT_TITLE, SHARE_IMAGE_SIZE } from "@/utils/pageMetadata";

// The image that social networks show when a link to the site is shared
export const alt = DEFAULT_TITLE;
export const size = SHARE_IMAGE_SIZE;
export const contentType = "image/png";

// colors of the site (globals.css): dark background, light text, blue of the logo
const BACKGROUND = "#02000f";
const TEXT = "#f4f0ff";
const LOGO_BLUE = "#08c3fd";

const logoData = await readFile(
  join(process.cwd(), "public", "smal logo svg Miroslav Jovic Frontend Developer.svg"),
  "base64"
);
const logoSrc = `data:image/svg+xml;base64,${logoData}`;

// fonts of the site: Lexend for headings, Poppins for text (the image cannot load them from CSS)
const lexendMedium = await readFile(join(process.cwd(), "assets", "fonts", "Lexend-Medium.ttf"));
const poppinsRegular = await readFile(
  join(process.cwd(), "assets", "fonts", "Poppins-Regular.ttf")
);

export default function Image() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        padding: "0 100px",
        background: BACKGROUND,
        fontFamily: "Poppins",
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse draws only a plain img */}
      <img src={logoSrc} width={220} height={220} alt="" />
      <div style={{ display: "flex", flexDirection: "column", marginLeft: 70 }}>
        <div
          style={{
            fontFamily: "Lexend",
            fontSize: 88,
            fontWeight: 500,
            letterSpacing: "-0.02em",
            color: TEXT,
          }}
        >
          Miroslav Jović
        </div>
        <div style={{ fontSize: 52, color: LOGO_BLUE, marginTop: 12 }}>Frontend Developer</div>
        <div style={{ fontSize: 30, color: TEXT, opacity: 0.6, marginTop: 40 }}>
          miroslavjovic.com
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: "Lexend", data: lexendMedium, style: "normal", weight: 500 },
        { name: "Poppins", data: poppinsRegular, style: "normal", weight: 400 },
      ],
    }
  );
}
