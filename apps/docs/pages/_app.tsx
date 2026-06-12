import { useEffect } from "react";
import type { AppProps } from "next/app";
import "../styles/globals.css";

export default function App({ Component, pageProps }: AppProps) {
  useEffect(() => {
    document.documentElement.classList.add("dark");
    document.documentElement.classList.remove("light");
    document.documentElement.style.colorScheme = "dark";
    try {
      localStorage.setItem("theme", "dark");
    } catch {
      /* SSR / private mode */
    }
  }, []);

  return <Component {...pageProps} />;
}
