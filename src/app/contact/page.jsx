// components
import ContactComponent from "@/components/PageComponents/homePage/contact/ContactComponent";
import LinksText from "@/components/PageComponents/homePage/contact/LinksText";

// data
import { contactData } from "@/utils/allData/contact";
import { pageMetadata } from "@/utils/pageMetadata";

// style
import styles from "./page.module.css";

// Static metadata
export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Get in touch with Miroslav Jović, frontend developer. Send a message about a project, a job opportunity or a collaboration.",
  path: "/contact",
});

function Contact() {
  return (
    <main className={`${styles.container} layoutContainerAll`}>
      <header>
        <h1>{contactData.headlineText}</h1>
        <h2>{contactData.descriptionText}</h2>
        <LinksText />
      </header>
      <ContactComponent />
    </main>
  );
}

export default Contact;
