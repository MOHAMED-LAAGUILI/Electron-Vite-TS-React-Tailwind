import en from "./locales/en.json" with { type: "json" };
import es from "./locales/es.json" with { type: "json" };
import fr from "./locales/fr.json" with { type: "json" };

export const LANGUAGES = ["en", "es", "fr"] as const;
export type Language = (typeof LANGUAGES)[number];

export const DEFAULT_LANGUAGE: Language = "en";

/** Each language is always listed under its own name, whatever the current UI language is. */
export const LANGUAGE_NAMES: Record<Language, string> = { en: "English", es: "Español", fr: "Français" };

export const resources = { en: { translation: en }, es: { translation: es }, fr: { translation: fr } };

/** Maps a locale such as "fr-CA" to a supported language, or to the default. */
export function toLanguage(locale: string): Language {
   const base = locale.toLowerCase().split("-")[0];
   return LANGUAGES.find(language => language === base) ?? DEFAULT_LANGUAGE;
}
