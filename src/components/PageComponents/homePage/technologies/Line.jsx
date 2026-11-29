"use client";

// react/next stuff
import Image from "next/image";

// images
import lineDark from "public/homePage/about/line dark Miroslav Jovic Frontend Developer.png";
import lineLight from "public/homePage/about/line light Miroslav Jovic Frontend Developer.png";

// style
import styles from "./technologies.module.css";

function Line() {
  return (
    <>
      {/* both versions are rendered and CSS shows the one for the current theme */}
      <Image
        className={`${styles.lineTech} ${styles.forLightTheme}`}
        src={lineDark}
        alt="line Miroslav Jovic Frontend Developer"
        title="line Miroslav Jovic Frontend Developer"
        width={0}
        height={0}
      />
      <Image
        className={`${styles.lineTech} ${styles.forDarkTheme}`}
        src={lineLight}
        alt="line Miroslav Jovic Frontend Developer"
        title="line Miroslav Jovic Frontend Developer"
        width={0}
        height={0}
      />
    </>
  );
}

export default Line;
