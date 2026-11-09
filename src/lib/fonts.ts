import { Geist_Mono, Montserrat } from "next/font/google";

// next/font needs literal options. `latin-ext` covers Turkmen (ý, ň, ş, ž, ä), `cyrillic` covers Russian.
// Montserrat is the single brand typeface (Bold for headings, Regular for text). It is a variable
// font: one self-hosted file per subset covers every weight, so no `weight` list is needed and the
// whole site loads just one family.
const montserrat = Montserrat({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-montserrat",
  display: "swap",
});

// Only used for SKUs and codes in the admin, so it is not worth preloading on every page.
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap", preload: false });

/** Class list that exposes every font as a CSS variable on <html>. */
export const fontVariables = `${montserrat.variable} ${geistMono.variable}`;
