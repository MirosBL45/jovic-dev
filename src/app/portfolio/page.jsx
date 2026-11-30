// components
import PortfolioCard from "@/components/UIComponents/Cards/PortfolioCard";

// data
import { portfolioData } from "@/utils/allData/mainPortfolio";
import { pageMetadata } from "@/utils/pageMetadata";

// style
import styles from "./page.module.css";

// Static metadata
export const metadata = pageMetadata({
  title: "Portfolio",
  description:
    "Browse my work by category: web apps, browser games and websites, built with React, Next.js, JavaScript and modern CSS.",
  path: "/portfolio",
});

function Portfolio() {
  return (
    <main className={`${styles.container} ${styles.mainHolder}`}>
      <h2>
        Choose {"["}an area{"]"} to see my work
      </h2>
      <PortfolioCard portfolioData={portfolioData} />
    </main>
  );
}

export default Portfolio;
