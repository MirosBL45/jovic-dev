"use client";

// react/next stuff
import Image from "next/image";

// data
import { aboutDataText } from "@/utils/allData/about";

// style
import styles from "./about.module.css";

// images
import lineDark from "public/homePage/about/line dark Miroslav Jovic Frontend Developer.png";
import lineLight from "public/homePage/about/line light Miroslav Jovic Frontend Developer.png";
import squareDark from "public/homePage/about/square dark Miroslav Jovic Frontend Developer.png";
import squareLight from "public/homePage/about/square light Miroslav Jovic Frontend Developer.png";
// import Miroslav from 'public/homePage/about/Miroslav Jovic Frontend Developer.webp';
// import MiroslavLight from 'public/homePage/about/light Miroslav Jovic Frontend Developer.webp';
import MiroslavImage from "public/homePage/about/Miroslav Jovic Frontend Developer.webp";

function AboutText() {
  return (
    <div className={styles.aboutTextMainWithLine}>
      <section className={styles.textMe}>
        <article className={styles.articleText}>
          {aboutDataText.map((item) => (
            <div className={styles.textandIcons} key={item.id}>
              <div className={styles.justText}>
                <h3>{item.title}</h3> <p>{item.text}</p>
              </div>
              {/* both versions are rendered and CSS shows the one for the current theme */}
              <Image
                className={`${styles.square} ${styles.forLightTheme}`}
                src={squareDark}
                alt="square Miroslav Jovic Frontend Developer"
                title="square Miroslav Jovic Frontend Developer"
                width={32}
                height={32}
              />
              <Image
                className={`${styles.square} ${styles.forDarkTheme}`}
                src={squareLight}
                alt="square Miroslav Jovic Frontend Developer"
                title="square Miroslav Jovic Frontend Developer"
                width={32}
                height={32}
              />
              <Image
                className={`${styles.line} ${styles.forLightTheme}`}
                src={lineDark}
                alt="line Miroslav Jovic Frontend Developer"
                title="line Miroslav Jovic Frontend Developer"
                width={0}
                height={0}
              />
              <Image
                className={`${styles.line} ${styles.forDarkTheme}`}
                src={lineLight}
                alt="line Miroslav Jovic Frontend Developer"
                title="line Miroslav Jovic Frontend Developer"
                width={0}
                height={0}
              />
            </div>
          ))}
        </article>
        <div className={styles.miroslav}>
          <Image
            // src={mode === 'light' ? Miroslav : MiroslavLight}
            src={MiroslavImage}
            alt="Miroslav Jovic Frontend Developer"
            title="Miroslav Jovic Frontend Developer"
            width={0}
            height={0}
            sizes="100vw"
            // sizes="245px"
            // width="777"
            // height="1092"
          />
        </div>
      </section>
      <hr className={styles.horizontalLine} />
    </div>
  );
}

export default AboutText;
