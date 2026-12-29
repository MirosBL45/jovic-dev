// react/next stuff
import Link from "next/link";

// data
import { portfolioData } from "@/utils/allData/mainPortfolio";

// style
import styles from "./page.module.css";

export default function JustLinks({ category }) {
  return (
    <section className={styles.links}>
      {portfolioData.map(({ id, title, url, forUrl }) => (
        <Link
          key={id}
          href={url}
          title={`Click to see ${title}`}
          className={category === forUrl ? `${styles.button}` : `${styles.flatButton}`}
        >
          {title}
        </Link>
      ))}
    </section>
  );
}
