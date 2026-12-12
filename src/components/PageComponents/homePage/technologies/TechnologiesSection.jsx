"use client";

// react/next stuff
import { useState, useRef } from "react";

// utils
import { joinClasses } from "@/utils/classNames";

// style
import styles from "./technologies.module.css";

// Only "Show more/less" runs in the browser: the server sends every technology,
// and until "Show more" CSS hides those after the first ones.
function TechnologiesSection({ children }) {
  const [isBig, setIsBig] = useState(false);
  const sectionRef = useRef(null);

  const handleToggle = () => {
    if (isBig) {
      setIsBig(false);
      requestAnimationFrame(() => {
        sectionRef.current?.scrollIntoView({ behavior: "smooth" });
      });
    } else {
      setIsBig(true);
    }
  };

  return (
    <div
      id="technologies"
      ref={sectionRef}
      className={joinClasses(styles.allTechnologies, !isBig && styles.collapsed)}
    >
      {children}
      <p onClick={handleToggle} className="flat">
        {isBig ? "Show fewer technologies" : "Show more technologies"}
      </p>
    </div>
  );
}

export default TechnologiesSection;
