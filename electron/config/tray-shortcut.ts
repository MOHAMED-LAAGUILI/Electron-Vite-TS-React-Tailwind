import path from "node:path";
import { app, Menu, nativeTheme, Tray } from "electron";
import { APP_INFO } from "../../global/app-info";
import { VITE_PUBLIC } from "./env-config";
import { getMainWindow } from "./window-manager";
import i18n from "./localization";
import { settingsStore } from "../store/settingsStore";

export function createTrayShortcut() {
   const tray = new Tray(path.join(VITE_PUBLIC, "icons/icon.png"));

   const contextMenu = Menu.buildFromTemplate([
      {
         label: i18n.t("menu.language"),
         submenu: [
            {
               label: i18n.t("menu.languageOptions.english"),
               type: "radio",
               checked: i18n.language === "en",
               click: () => {
                  settingsStore.setLanguage("en");
                  i18n.changeLanguage("en");
               },
            },
            {
               label: i18n.t("menu.languageOptions.spanish"),
               type: "radio",
               checked: i18n.language === "es",
               click: () => {
                  settingsStore.setLanguage("es");
                  i18n.changeLanguage("es");
               },
            },
         ],
      },
      {
         click: () => {
            getMainWindow()?.show();
         },
         label: `Open ${APP_INFO.appName}`,
      },
      {
         checked: true,
         label: "Launch on Startup",
         submenu: [
            {
               click: () => {
                  app.setLoginItemSettings({
                     openAtLogin: true,
                  });
               },
               label: "Enable",
               type: "radio",
            },
            {
               click: () => {
                  app.setLoginItemSettings({
                     openAtLogin: false,
                  });
               },
               label: "Disable",
               type: "radio",
            },
         ],
         type: "submenu",
      },
      {
         label: "Theme Mode",
         submenu: [
            {
               checked: nativeTheme.themeSource === "system",
               click: () => {
                  nativeTheme.themeSource = "system";

                  // send boolean to renderer: true = dark, false = light
                  getMainWindow()?.webContents.send("dark-mode:changed", nativeTheme.shouldUseDarkColors);
               },
               label: "System",
               type: "radio",
            },
            {
               checked: nativeTheme.themeSource === "light",
               click: () => {
                  nativeTheme.themeSource = "light";

                  // explicit boolean for light
                  getMainWindow()?.webContents.send("dark-mode:changed", false);
               },
               label: "Light",
               type: "radio",
            },
            {
               checked: nativeTheme.themeSource === "dark",
               click: () => {
                  nativeTheme.themeSource = "dark";

                  // explicit boolean for dark
                  getMainWindow()?.webContents.send("dark-mode:changed", true);
               },
               label: "Dark",
               type: "radio",
            },
         ],
      },

      {
         checked: app.getLoginItemSettings().openAtLogin,
         click: menuItem => {
            app.setLoginItemSettings({
               openAtLogin: menuItem.checked,
            });
         },
         label: "Launch on Startup",
         type: "checkbox",
      },

      { type: "separator" },
      {
         click: () => app.quit(),
         label: "Quit",
      },
   ]);
   //contextMenu.items[2].checked = true

   tray.setToolTip(APP_INFO.appName);
   tray.setContextMenu(contextMenu);
   tray.on("click", () => {
      getMainWindow()?.show();
   });
   tray.on("double-click", () => {
      getMainWindow()?.hide();
   });
   app.on("before-quit", () => {
      tray.destroy();
   });
}
