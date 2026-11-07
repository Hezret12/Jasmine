import { Geist_Mono, Inter, Montserrat } from "next/font/google";

// next/font needs literal options. `latin-ext` covers Turkmen (ý, ň, ş, ž, ä), `cyrillic` covers Russian.
// Both are variable fonts: one file per subset covers every weight, so no `weight` list is needed.
const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

// Headings and the wordmark — the geometric sans of the JASMÍN identity.
const montserrat = Montserrat({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-montserrat",
  display: "swap",
});

// Only used for SKUs and codes in the admin, so it is not worth preloading on every page.
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap", preload: false });

/** Class list that exposes every font as a CSS variable on <html>. */
export const fontVariables = `${inter.variable} ${montserrat.variable} ${geistMono.variable}`;
