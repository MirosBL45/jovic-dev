//components
import About from "@/components/PageComponents/homePage/about/About";
import Portfolio from "@/components/PageComponents/homePage/portfolio/Portfolio";
import Contact from "@/components/PageComponents/homePage/contact/Contact";
import Landing from "@/components/PageComponents/homePage/landing/Landing";
import Technologies from "@/components/PageComponents/homePage/technologies/Technologies";
import { SITE_DESCRIPTION, pageMetadata } from "@/utils/pageMetadata";

// style
import "./globals.css";

export const metadata = pageMetadata({ description: SITE_DESCRIPTION, path: "/" });

export default function Home() {
  return (
    <>
      <Landing />
      <Portfolio />
      <About />
      <Technologies />
      <Contact />
    </>
  );
}
