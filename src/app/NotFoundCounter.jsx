"use client";

// react/next stuff
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";

// Shows the seconds left on the 404 page and then opens the home page.
export default function NotFoundCounter() {
  // Time in seconds
  const timeout = 60;
  const router = useRouter();
  const [counter, setCounter] = useState(timeout);

  useEffect(() => {
    const interval = setInterval(() => {
      setCounter((prevCounter) => prevCounter - 1);
    }, 1000);

    const redirect = setTimeout(() => {
      router.push("/");
    }, timeout * 1000);

    // both stop when the visitor leaves the 404 page, so nobody is sent home from another page
    return () => {
      clearInterval(interval);
      clearTimeout(redirect);
    };
  }, [router]);

  return counter;
}
