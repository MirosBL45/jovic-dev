// react/next stuff
import Link from "next/link";

// data
import { termsDataText } from "@/utils/allData/terms";
import { pageMetadata } from "@/utils/pageMetadata";

// style
import styles from "./page.module.css";

// Static metadata
export const metadata = pageMetadata({
  title: "Terms of Service",
  description:
    "Terms of service for miroslavjovic.com: use of the website, intellectual property, project demonstrations and external services.",
  path: "/terms",
});

function Terms() {
  return (
    <main className={styles.container}>
      <header>
        <h1>{termsDataText.headlineText}</h1>
        <h2>{termsDataText.descriptionText}</h2>
      </header>

      <p>{termsDataText.lastUpdated}</p>
      <p>{termsDataText.introText}</p>

      {termsDataText.sections.map((section) => (
        <section key={section.id}>
          <h2>{section.title}</h2>

          {section.text && <span>{section.text}</span>}

          {section.list && (
            <ul>
              {section.list.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          )}

          {section.afterText && <p>{section.afterText}</p>}

          {section.isContact && (
            <Link href="/contact" title="Miroslav Jović Frontend Developer">
              contact me.
            </Link>
          )}
        </section>
      ))}
    </main>
  );
}

export default Terms;
