// Russian and Turkmen letters → ASCII, so generated slugs stay readable in URLs.
const TRANSLITERATION: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
  н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch",
  ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  ý: "y", ä: "a", ö: "o", ü: "u", ş: "s", ç: "c", ň: "n", ž: "z", í: "i",
};

/** `Новый вкус: Şetdaly` → `novyy-vkus-setdaly`. */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]/g, (char) => TRANSLITERATION[char] ?? "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}
