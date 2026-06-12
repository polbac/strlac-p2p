import React from "react";
import type { DocsThemeConfig } from "nextra-theme-docs";

const config: DocsThemeConfig = {
  logo: (
    <span style={{ fontWeight: 700, letterSpacing: "0.25em", fontSize: "0.95rem" }}>
      STRLAC
    </span>
  ),
  project: {
    link: "https://github.com/polbac/strlac-p2p",
  },
  docsRepositoryBase:
    "https://github.com/polbac/strlac-p2p/tree/main/apps/docs",
  footer: {
    content: (
      <span>
        STRLAC — colectivo tecno-biológico ·{" "}
        <a href="https://www.strlac.xyz" target="_blank" rel="noreferrer">
          strlac.xyz
        </a>
      </span>
    ),
  },
  darkMode: false,
  backgroundColor: {
    dark: "#0a0a0a",
    light: "#0a0a0a",
  },
  head: (
    <>
      <meta name="color-scheme" content="dark" />
      <meta name="theme-color" content="#0a0a0a" />
    </>
  ),
  sidebar: {
    defaultMenuCollapseLevel: 1,
  },
  editLink: {
    content: "Editar en GitHub →",
  },
  feedback: {
    content: null,
    labels: "question",
    useLink: () => "https://github.com/polbac/strlac-p2p/issues",
  },
  toc: {
    backToTop: true,
  },
};

export default config;
