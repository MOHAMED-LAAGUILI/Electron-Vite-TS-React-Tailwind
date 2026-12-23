import i18n from "i18next";
import { DEFAULT_LANGUAGE, resources } from "../../shared/i18n";
import { settingsStore } from "../store/settings-store";

export async function initI18n(): Promise<void> {
   await i18n.init({
      fallbackLng: DEFAULT_LANGUAGE,
      interpolation: { escapeValue: false },
      lng: settingsStore.get().language,
      resources,
   });
}

export default i18n;
