"use client";

// react/next stuff
import { useTheme } from "next-themes";

// style
import styles from "./darkModeToggle.module.css";

// icons
import { BsMoonStarsFill } from "react-icons/bs";
import { ImSun } from "react-icons/im";

function DarkModeToggle({ setIsNavShowing }) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <button
      type="button"
      className={styles.container}
      onClick={() => {
        setIsNavShowing(false);
        // set the opposite of the theme that is shown; the choice is remembered
        setTheme(resolvedTheme === "dark" ? "light" : "dark");
      }}
      aria-label="Toggle dark mode"
    >
      {/* the server doesn't know the theme, so both titles are rendered and CSS shows the right one */}
      <span
        className={`${styles.titleLayer} ${styles.forLightTheme}`}
        title="Switch to Dark mode"
      />
      <span
        className={`${styles.titleLayer} ${styles.forDarkTheme}`}
        title="Switch to Light mode"
      />
      <span className={styles.icon}>
        <BsMoonStarsFill />
      </span>
      <span className={styles.icon}>
        <ImSun />
      </span>
      <span className={styles.ball} />
    </button>
  );
}

export default DarkModeToggle;
