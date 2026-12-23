import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { DEFAULT_LANGUAGE, type Language, resources } from "../../shared/i18n";

/** The main process owns the language: it passes the initial one in and announces every change. */
export async function initI18n(language: Language): Promise<void> {
   const applyToDocument = (lng: string) => {
      document.documentElement.lang = lng;
   };
   i18n.on("languageChanged", applyToDocument);
   await i18n.use(initReactI18next).init({
      fallbackLng: DEFAULT_LANGUAGE,
      interpolation: { escapeValue: false },
      lng: language,
      resources,
   });
}

export default i18n;
