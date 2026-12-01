// react/next stuff
import Link from "next/link";

// data
import { privacyDataText } from "@/utils/allData/privacy";
import { pageMetadata } from "@/utils/pageMetadata";

// style
import styles from "./page.module.css";

// Static metadata
export const metadata = pageMetadata({
  title: "Privacy Policy",
  description:
    "Privacy policy of miroslavjovic.com: what information is collected, how analytics and cookies are used and how your data is protected.",
  path: "/privacy",
});

function Privacy() {
  return (
    <main className={styles.container}>
      <header>
        <h1>{privacyDataText.headlineText}</h1>
        <h2>{privacyDataText.descriptionText}</h2>
      </header>

      <p>{privacyDataText.lastUpdated}</p>

      {privacyDataText.sections.map((section) => (
        <section key={section.id}>
          <h2>{section.title}</h2>

          {section.text && <span>{section.text}</span>}

          {section.afterText && <p>{section.afterText}</p>}

          {section.list && (
            <ul>
              {section.list.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          )}

          {section.afterListText && <p>{section.afterListText}</p>}

          {section.isContact && (
            <Link title="Miroslav Jović Frontend Developer" href="/contact">
              contact me.
            </Link>
          )}
        </section>
      ))}
    </main>
  );
}

export default Privacy;
