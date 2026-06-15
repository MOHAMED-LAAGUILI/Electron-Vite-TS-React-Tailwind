import i18n, { type Resource } from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import en from "./locales/en/translation.json";
import es from "./locales/es/translation.json";
import fr from "./locales/fr/translation.json";

const FALLBACK_LANGUAGE = "en" as const;

const resources = {
   en: {
      translation: en,
   },
   es: {
      translation: es,
   },
   fr: {
      translation: fr,
   },
} satisfies Resource;

const initializeI18n = async (): Promise<void> => {
   await i18n
      .use(LanguageDetector)
      .use(initReactI18next)
      .init({
         debug: import.meta.env.DEV,

         defaultNS: "translation",

         detection: {
            caches: ["localStorage"],
            order: ["localStorage", "navigator"],
         },

         fallbackLng: FALLBACK_LANGUAGE,

         interpolation: {
            escapeValue: false,
         },
         ns: ["translation"],
         resources,
      });

   try {
      const language = await window.translationAPI?.getLanguage();

      if (language && language in resources && language !== i18n.resolvedLanguage) {
         await i18n.changeLanguage(language);
      }
   } catch (error) {
      console.error("[i18n] Failed to load persisted language:", error);
   }
};

void initializeI18n();

export default i18n;
