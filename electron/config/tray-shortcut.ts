import path from "node:path";
import { app, Menu, nativeTheme, Tray } from "electron";
import { APP_INFO } from "../../global/app-info";
import { settingsStore } from "../store/settingsStore";
import { isActivityBarVisible, toggleActivityBarWindow } from "./activity-bar-window";
import { VITE_PUBLIC } from "./env-config";
import i18n from "./localization";
import { getMainWindow } from "./window-manager";

export function createTrayShortcut() {
   //  const isMac = process.platform === 'darwin'

   const tray = new Tray(path.join(VITE_PUBLIC, "icons/icon.png"));

   const t = i18n.t.bind(i18n);

   const buildMenu = () =>
      Menu.buildFromTemplate([
         {
            label: t("menu.language"),
            submenu: [
               {
                  checked: i18n.language === "en",

                  click: () => {
                     settingsStore.setLanguage("en");
                     i18n.changeLanguage("en");
                  },
                  icon: path.join(VITE_PUBLIC, "menus/en.png"),
                  label: t("menu.languageOptions.english"),
                  type: "radio",
               },
               {
                  checked: i18n.language === "es",

                  click: () => {
                     settingsStore.setLanguage("es");
                     i18n.changeLanguage("es");
                  },
                  icon: path.join(VITE_PUBLIC, "menus/es.jpg"),
                  label: t("menu.languageOptions.spanish"),
                  type: "radio",
               },
               {
                  checked: i18n.language === "fr",

                  click: () => {
                     settingsStore.setLanguage("fr");
                     i18n.changeLanguage("fr");
                  },
                  icon: path.join(VITE_PUBLIC, "menus/fr.png"),
                  label: t("menu.languageOptions.french"),
                  type: "radio",
               },
            ],
         },

         {
            click: () => {
               getMainWindow()?.show();
            },
            label: `${t("menu.open")} ${APP_INFO.appName}`,
         },

         {
            checked: true,
            label: t("menu.launchOnStartup"),
            submenu: [
               {
                  click: () => {
                     app.setLoginItemSettings({
                        openAtLogin: true,
                     });
                  },
                  label: t("menu.enable"),
                  type: "radio",
               },
               {
                  click: () => {
                     app.setLoginItemSettings({
                        openAtLogin: false,
                     });
                  },
                  label: t("menu.disable"),
                  type: "radio",
               },
            ],
            type: "submenu",
         },

         {
            label: t("menu.theme.title"),
            submenu: [
               {
                  checked: nativeTheme.themeSource === "system",
                  click: () => {
                     nativeTheme.themeSource = "system";

                     getMainWindow()?.webContents.send("dark-mode:changed", nativeTheme.shouldUseDarkColors);
                  },
                  label: t("menu.theme.system"),
                  type: "radio",
               },
               {
                  checked: nativeTheme.themeSource === "light",
                  click: () => {
                     nativeTheme.themeSource = "light";

                     getMainWindow()?.webContents.send("dark-mode:changed", false);
                  },
                  label: t("menu.theme.light"),
                  type: "radio",
               },
               {
                  checked: nativeTheme.themeSource === "dark",
                  click: () => {
                     nativeTheme.themeSource = "dark";

                     getMainWindow()?.webContents.send("dark-mode:changed", true);
                  },
                  label: t("menu.theme.dark"),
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
            label: t("menu.launchOnStartup"),
            type: "checkbox",
         },

         { type: "separator" },

         {
            checked: isActivityBarVisible(),
            click: () => {
               toggleActivityBarWindow();
               tray.setContextMenu(buildMenu());
            },
            label: "Activity Bar",
            type: "checkbox",
         },

         { type: "separator" },

         {
            click: () => app.quit(),
            label: t("menu.quit"),
         },
      ]);
   tray.setToolTip(APP_INFO.appName);

   tray.setContextMenu(buildMenu());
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
