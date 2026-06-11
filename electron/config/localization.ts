import i18n from "i18next";
import Backend from "i18next-fs-backend";
import path from "path";
import { app } from "electron";
import { VITE_PUBLIC } from "./env-config";
import { settingsStore } from "../store/settingsStore";

// Resolve the path to your translation assets
const isPackaged = app.isPackaged;
const localesPath = isPackaged
   ? path.join(process.resourcesPath, "app.asar", "dist", "locales") // Or where your builder outputs public folders
   : path.join(VITE_PUBLIC, "/locales");

i18n
   .use(Backend)
   // Cast options to `any` to avoid TypeScript overload issues with i18next types
   .init({
      fallbackLng: "en",
      lng: settingsStore.getLanguage(), // Default language from store
      // Initialize synchronously in the main process so translations
      // are available immediately (prevents returning keys like 'menu.help')
      initImmediate: false,
      backend: {
         loadPath: path.join(localesPath, "{{lng}}/{{ns}}.json"),
      },
   } as never);

export default i18n;
