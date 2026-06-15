import i18n from "i18next";

import en from "../../src/locales/en/translation.json";
import es from "../../src/locales/es/translation.json";
import fr from "../../src/locales/fr/translation.json";

import { settingsStore } from "../store/settingsStore";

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
} as const;

void i18n.init({
   defaultNS: "translation",

   fallbackLng: "en",

   interpolation: {
      escapeValue: false,
   },
   lng: settingsStore.getLanguage(),
   ns: ["translation"],
   resources,
});

export default i18n;
