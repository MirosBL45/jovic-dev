"use client";

// react/next stuff
import { useState, useRef } from "react";

// data
import { technologiesText, technologiesTextBig } from "@/utils/allData/technologies";

// components
import Line from "./Line";

// style
import styles from "./technologies.module.css";

function Technologies() {
  const [isBig, setIsBig] = useState(false);
  const sectionRef = useRef(null);

  const technologies = isBig ? technologiesTextBig : technologiesText;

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
    <div id="technologies" ref={sectionRef} className={styles.allTechnologies}>
      <section className={styles.gridSection}>
        {technologies.map((tech) => (
          <div key={tech.id} className={styles.technology}>
            <span title={tech.title}>{tech.icon}</span>
            <h3>
              <Line />
              {tech.title}
            </h3>
            <p>{tech.text}.</p>
          </div>
        ))}
      </section>
      <p onClick={handleToggle} className="flat">
        {isBig ? "Show fewer technologies" : "Show more technologies"}
      </p>
    </div>
  );
}

export default Technologies;
