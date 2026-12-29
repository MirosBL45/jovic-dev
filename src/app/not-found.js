// react/next stuff
import Link from "next/link";
import Image from "next/image";

// components
import NotFoundCounter from "./NotFoundCounter";

// style
import styles from "./page.module.css";

// images
import notFound from "public/notFound-Miroslav-Jovic-Frontend-Developer.svg";

export default function NotFound() {
  return (
    <div className={styles.notFoundContainer}>
      <div className={styles.notFoundText}>
        <h2>Whoops!!!</h2>
        <p>It seems you&apos;ve ventured into uncharted territory.</p>
        <p>The page you&apos;re looking for might be on a vacation or has taken a coffee break.</p>
        <p>
          In the meantime, if you&apos;re feeling adventurous, you can explore other corners of my
          digital realm.
        </p>
        <p>
          If you believe this is a technical glitch, feel free to let{" "}
          <Link title="Send me message" href="/contact">
            me know
          </Link>{" "}
          this.
        </p>
        <p>Thanks for your patience, and happy exploring!</p>
        <p>
          <Link title="Click here to return on Home Page" href="/">
            Return Home
          </Link>{" "}
          or you will be redirected in <NotFoundCounter /> seconds.
        </p>
      </div>
      <div className={styles.item}>
        <Image
          src={notFound}
          alt="not found Miroslav Jovic Frontend Developer"
          title="not found Miroslav Jovic Frontend Developer"
          className="moveImage"
        />
      </div>
    </div>
  );
}
