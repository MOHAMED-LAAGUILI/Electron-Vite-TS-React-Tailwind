import { BrowserWindow, ipcMain } from "electron";
import i18n from "../config/localization";
import { createApplicationMenu } from "../config/menu-manager";
import settingsStore from "../store/settingsStore";

export function registerLanguageIpcHandlers() {
   // Provide stored language to renderer on request
   ipcMain.handle("settings:get-language", () => {
      try {
         // lazy import settingsStore to avoid loading in renderer
         return settingsStore.getLanguage();
      } catch (e) {
         console.warn("Failed to get stored language:", e);
         return "en";
      }
   });

   // Listen for language change requests from renderer and broadcast to windows
   ipcMain.on("app-language-changed", (_event, lng: string) => {
      try {
         i18n.changeLanguage(lng);
      } catch (e) {
         console.warn("Failed to change i18n language:", e);
      }
      try {
         settingsStore.setLanguage(lng);
      } catch (e) {
         console.warn("Failed to persist language setting:", e);
      }
      BrowserWindow.getAllWindows().forEach(w => {
         w.webContents.send("menu-language-changed", lng);
      });
      // Rebuild application menu so any localized labels update
      createApplicationMenu();
   });

   // When the main-process i18n instance changes (for example via menu clicks),
   // broadcast the change to renderer windows and rebuild the menu.
   if (i18n) {
      i18n.on("languageChanged", (lng: string) => {
         try {
            settingsStore.setLanguage(lng);
         } catch (e) {
            console.warn("Failed to persist language setting:", e);
         }
         BrowserWindow.getAllWindows().forEach(w => {
            w.webContents.send("menu-language-changed", lng);
         });
         createApplicationMenu();
      });
   }
}
