import type { Locale } from "@/i18n/config";

interface LanguageTexts {
  languages: Record<Locale, string>;
  optionalLanguage: string;
  optionalHint: string;
}

/** "Turkmen" for the required language, "Russian (optional)" for the others. */
export function languageLabel(shell: LanguageTexts, language: Locale) {
  return language === "tk" ? shell.languages.tk : shell.optionalLanguage.replace("{language}", shell.languages[language]);
}

/** A section description, followed for Russian and English by a note that the field may stay empty. */
export function withOptionalHint(shell: LanguageTexts, language: Locale, text: string) {
  return language === "tk" ? text : `${text} ${shell.optionalHint}`;
}
