import { ipcMain, nativeTheme } from "electron";

export function registerDarkModeIpcHandlers() {
   ipcMain.handle("dark-mode:toggle", () => {
      if (nativeTheme.shouldUseDarkColors) {
         nativeTheme.themeSource = "light";
      } else {
         nativeTheme.themeSource = "dark";
      }
      return nativeTheme.shouldUseDarkColors;
   });

   ipcMain.handle("dark-mode:system", () => {
      nativeTheme.themeSource = "system";
   });

   ipcMain.handle("dark-mode:get", () => {
      return nativeTheme.shouldUseDarkColors;
   });
}
