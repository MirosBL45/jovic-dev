// data
import { technologiesText, technologiesTextBig } from "@/utils/allData/technologies";

// utils
import { joinClasses } from "@/utils/classNames";

// components
import Line from "./Line";
import TechnologiesSection from "./TechnologiesSection";

// style
import styles from "./technologies.module.css";

function Technologies() {
  return (
    <TechnologiesSection>
      <section className={styles.gridSection}>
        {technologiesTextBig.map((tech, index) => (
          <div
            key={tech.id}
            className={joinClasses(
              styles.technology,
              index >= technologiesText.length && styles.extra
            )}
          >
            <span title={tech.title}>{tech.icon}</span>
            <h3>
              <Line />
              {tech.title}
            </h3>
            <p>{tech.text}.</p>
          </div>
        ))}
      </section>
    </TechnologiesSection>
  );
}

export default Technologies;
