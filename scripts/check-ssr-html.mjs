import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

// Prerendered pages from `npm run build` and the HTML file each one is written to.
const PAGES = [
  { route: "/", file: "index.html" },
  { route: "/portfolio", file: "portfolio.html" },
];
const PRERENDER_DIR = path.join(".next", "server", "app");

// Returns what the server-rendered <body> is missing, outside of <script> tags.
export function findMissingContent(html) {
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i);

  if (!body) {
    return ["<body>"];
  }

  const visible = body[1].replace(/<script\b[\s\S]*?<\/script>/gi, "");
  const missing = [];

  if (!/<h[1-3][\s>]/i.test(visible)) {
    missing.push("heading (h1-h3)");
  }

  if (!/<nav[\s>]/i.test(visible)) {
    missing.push("navigation (<nav>)");
  }

  return missing;
}

function checkPage({ route, file }) {
  const filePath = path.join(PRERENDER_DIR, file);

  if (!existsSync(filePath)) {
    return `${route}: ${filePath} not found, run \`npm run build\` first`;
  }

  const missing = findMissingContent(readFileSync(filePath, "utf8"));
  return missing.length > 0 ? `${route}: missing ${missing.join(", ")}` : null;
}

function main() {
  const problems = PAGES.map(checkPage).filter(Boolean);

  if (problems.length > 0) {
    console.error("Server-rendered HTML is missing content:");
    problems.forEach((problem) => console.error(`  ${problem}`));
    process.exitCode = 1;
  } else {
    console.log(
      `Server-rendered HTML has headings and navigation: ${PAGES.map((p) => p.route).join(", ")}`
    );
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
