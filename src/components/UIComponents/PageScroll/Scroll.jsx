"use client";

// react/next stuff
import { usePathname } from "next/navigation";
import { useEffect } from "react";

const RETRY_DELAY_MS = 100;
const MAX_WAIT_MS = 2000;

export default function Scroll() {
  const pathname = usePathname();

  useEffect(() => {
    window.scrollTo(0, 0);

    let waited = 0;
    let timer;

    // the section can appear later than the first check (e.g. in dev), so keep looking for a while
    function scrollToSection() {
      const urlLinkWindow = window.location.href;
      const secen = urlLinkWindow.split("#")[1];
      if (!secen) return;

      const element = document.getElementById(secen);
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        return;
      }

      waited += RETRY_DELAY_MS;
      if (waited < MAX_WAIT_MS) {
        timer = setTimeout(scrollToSection, RETRY_DELAY_MS);
      }
    }

    timer = setTimeout(scrollToSection, RETRY_DELAY_MS);

    return () => clearTimeout(timer);
  }, [pathname]);

  return <></>;
}
