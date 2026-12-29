// components
import { notFound } from "next/navigation";
import ProjectsCard from "@/components/UIComponents/Cards/ProjectsCard";
import JustLinks from "./JustLinks";
// import ScrollButton from "@/components/UIComponents/ScrollButton/ScrollButton";

// data
import { itemsPortfolio } from "@/utils/allData/mainPortfolio";
import { pageMetadata } from "@/utils/pageMetadata";

// style
import styles from "./page.module.css";

const CATEGORY_METADATA = {
  apps: {
    title: "Apps Portfolio",
    description:
      "Web apps I built with React, Next.js and JavaScript, from SaaS tools and marketplaces to habit trackers and client projects.",
  },
  games: {
    title: "Games Portfolio",
    description:
      "Browser games I built with JavaScript and React: Blackjack, Poker, Memory game, Puzzle, Snake and Tic tac toe.",
  },
  websites: {
    title: "Websites Portfolio",
    description:
      "Websites I built for companies, studios and brands: responsive, fast and easy to use on every device.",
  },
};

// every category is built at build time, any other address is 404
export function generateStaticParams() {
  return Object.keys(itemsPortfolio).map((category) => ({ category }));
}
export const dynamicParams = false;

// Dynamic metadata
export async function generateMetadata({ params }) {
  const { category } = await params;

  if (!Object.hasOwn(CATEGORY_METADATA, category)) {
    return {};
  }

  return pageMetadata({ ...CATEGORY_METADATA[category], path: `/portfolio/${category}` });
}

function getData(categoryObject) {
  const data = itemsPortfolio[categoryObject];

  if (data) {
    return data;
  }

  return notFound();
}

async function Category({ params }) {
  const { category } = await params;
  const data = getData(category);

  return (
    <>
      <JustLinks category={category} />
      <header>
        <h2 className={styles.catTitle}>{category}</h2>
      </header>
      <ProjectsCard projects={data} />
      {/* <ScrollButton /> */}
    </>
  );
}

export default Category;
