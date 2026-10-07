export type Theme = "light" | "dark";

/** Public-site backdrop: animated ice canvas ("glass") or the flat theme colour. */
export type BackgroundMode = "glass" | "color";

export const THEME_STORAGE_KEY = "jasmine:theme";
export const BACKGROUND_STORAGE_KEY = "jasmine:background";
export const GLASS_CLASS = "bg-glass";

/**
 * Inlined in <head> so the correct theme + background classes are applied
 * before first paint (no flash). Theme falls back to the OS preference,
 * background mode defaults to "glass".
 */
export const themeInitScript = `(function(){var d=document.documentElement;d.classList.add("js");try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.classList.toggle("dark",t==="dark");d.style.colorScheme=t;d.classList.toggle("${GLASS_CLASS}",localStorage.getItem("${BACKGROUND_STORAGE_KEY}")!=="color")}catch(e){d.classList.add("${GLASS_CLASS}")}})();`;
