import { Cormorant_Garamond, Geist_Mono, Inter } from "next/font/google";

// next/font needs literal options. `latin-ext` covers Turkmen (ý, ň, ş, ž, ä), `cyrillic` covers Russian.
const inter = Inter({
  subsets: ["latin", "latin-ext", "cyrillic"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap" });

/** Class list that exposes every font as a CSS variable on <html>. */
export const fontVariables = `${inter.variable} ${cormorant.variable} ${geistMono.variable}`;
