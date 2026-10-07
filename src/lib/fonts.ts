import { Cormorant_Garamond, Geist_Mono, Inter } from "next/font/google";

// next/font needs literal options. `latin-ext` covers Turkmen (ý, ň, ş, ž, ä), `cyrillic` covers Russian.
const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext", "cyrillic"],
  // Headings are always semibold, so one weight (plus its italic for the hero accent) is enough.
  weight: ["600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

// Only used for SKUs and codes in the admin, so it is not worth preloading on every page.
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap", preload: false });

/** Class list that exposes every font as a CSS variable on <html>. */
export const fontVariables = `${inter.variable} ${cormorant.variable} ${geistMono.variable}`;
