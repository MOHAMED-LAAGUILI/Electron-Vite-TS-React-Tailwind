import path from "node:path";
import { app, Menu, nativeTheme, Tray } from "electron";
import { APP_INFO } from "../../global/app-info";
import { VITE_PUBLIC } from "./env-config";
import { getMainWindow } from "./window-manager";
import i18n from "./localization";
import { settingsStore } from "../store/settingsStore";

export function createTrayShortcut() {
   //  const isMac = process.platform === 'darwin'

   const tray = new Tray(path.join(VITE_PUBLIC, "icons/icon.png"));

   const t = i18n.t.bind(i18n);

   const contextMenu = Menu.buildFromTemplate([
      {
         label: t("menu.language"),
         submenu: [
            {
               label: t("menu.languageOptions.english"),
               type: "radio",
               checked: i18n.language === "en",
               icon: path.join(VITE_PUBLIC, "menus/en.png"),

               click: () => {
                  settingsStore.setLanguage("en");
                  i18n.changeLanguage("en");
               },
            },
            {
               label: t("menu.languageOptions.spanish"),
               type: "radio",
               checked: i18n.language === "es",
               icon: path.join(VITE_PUBLIC, "menus/es.jpg"),

               click: () => {
                  settingsStore.setLanguage("es");
                  i18n.changeLanguage("es");
               },
            },
            {
               label: t("menu.languageOptions.french"),
               type: "radio",
               checked: i18n.language === "fr",
               icon: path.join(VITE_PUBLIC, "menus/fr.png"),

               click: () => {
                  settingsStore.setLanguage("fr");
                  i18n.changeLanguage("fr");
               },
            },
         ],
      },

      {
         label: `${t("menu.open")} ${APP_INFO.appName}`,
         click: () => {
            getMainWindow()?.show();
         },
      },

      {
         label: t("menu.launch"),
         type: "submenu",
         checked: true,
         submenu: [
            {
               label: t("menu.enable"),
               type: "radio",
               click: () => {
                  app.setLoginItemSettings({
                     openAtLogin: true,
                  });
               },
            },
            {
               label: t("menu.disable"),
               type: "radio",
               click: () => {
                  app.setLoginItemSettings({
                     openAtLogin: false,
                  });
               },
            },
         ],
      },

      {
         label: t("menu.theme.title"),
         submenu: [
            {
               label: t("menu.theme.system"),
               type: "radio",
               checked: nativeTheme.themeSource === "system",
               click: () => {
                  nativeTheme.themeSource = "system";

                  getMainWindow()?.webContents.send("dark-mode:changed", nativeTheme.shouldUseDarkColors);
               },
            },
            {
               label: t("menu.theme.light"),
               type: "radio",
               checked: nativeTheme.themeSource === "light",
               click: () => {
                  nativeTheme.themeSource = "light";

                  getMainWindow()?.webContents.send("dark-mode:changed", false);
               },
            },
            {
               label: t("menu.theme.dark"),
               type: "radio",
               checked: nativeTheme.themeSource === "dark",
               click: () => {
                  nativeTheme.themeSource = "dark";

                  getMainWindow()?.webContents.send("dark-mode:changed", true);
               },
            },
         ],
      },

      {
         label: t("menu.launchOnStartup"),
         type: "checkbox",
         checked: app.getLoginItemSettings().openAtLogin,
         click: menuItem => {
            app.setLoginItemSettings({
               openAtLogin: menuItem.checked,
            });
         },
      },

      { type: "separator" },

      {
         label: t("menu.quit"),
         click: () => app.quit(),
      },
   ]);
   tray.setToolTip(APP_INFO.appName);

   tray.setContextMenu(contextMenu);
   tray.on("click", () => {
      getMainWindow()?.show();
   });
   tray.on("double-click", () => {
      getMainWindow()?.hide();
   });
   app.on("quit", () => {
      tray.destroy();
   });
}
