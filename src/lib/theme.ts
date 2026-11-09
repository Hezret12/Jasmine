export type Theme = "light" | "dark";


export const THEME_STORAGE_KEY = "jasmine:theme";

/**
 * Inlined in <head> so the correct theme class is applied before first paint
 * (no flash). Falls back to the OS preference.
 */
export const themeInitScript = `(function(){var d=document.documentElement;d.classList.add("js");try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}d.classList.toggle("dark",t==="dark");d.style.colorScheme=t}catch(e){}})();`;
