import path from "node:path";
import { app, Menu, nativeTheme, Tray } from "electron";
import { APP_INFO } from "../../global/app-info";
import { VITE_PUBLIC } from "./env-config";
import { getMainWindow } from "./window-manager";

export function createTrayShortcut() {
   const tray = new Tray(path.join(VITE_PUBLIC, "tray-setting.png"));

   const contextMenu = Menu.buildFromTemplate([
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
