import { BrowserWindow, MenuItemConstructorOptions, shell } from "electron";
import i18n from "./localization";
import { settingsStore } from "../store/settingsStore";
import path from "node:path";
import { VITE_PUBLIC } from "./env-config";

export function getElectronMenuTemplate(): MenuItemConstructorOptions[] {
   return [
      
      {
         label: i18n.t("menu.file"),
         submenu: [
            {
               accelerator: "F5",
               click: () => BrowserWindow.getFocusedWindow()?.reload(),
               label: i18n.t("menu.reload"),
            },
            {
               accelerator: "Ctrl+F5",
               click: () => BrowserWindow.getFocusedWindow()?.webContents.reloadIgnoringCache(),
               label: i18n.t("menu.forceReload"),
            },
            { type: "separator" },
            {
               accelerator: "CmdOrCtrl+Q",
               label: i18n.t("menu.quit"),
               role: "quit",
            },
         ],
      },
      {
         label: i18n.t("menu.edit"),
         submenu: [
            { accelerator: "CmdOrCtrl+Z", role: "undo", label: i18n.t("menu.undo") },
            { accelerator: "CmdOrCtrl+Y", role: "redo", label: i18n.t("menu.redo") },
            { type: "separator" },
            { accelerator: "CmdOrCtrl+X", role: "cut", label: i18n.t("menu.cut") },
            { accelerator: "CmdOrCtrl+C", role: "copy", label: i18n.t("menu.copy") },
            { accelerator: "CmdOrCtrl+V", role: "paste", label: i18n.t("menu.paste") },
            { type: "separator" },
            { accelerator: "CmdOrCtrl+A", role: "selectAll", label: i18n.t("menu.selectAll") },
         ],
      },
      {
         label: i18n.t("menu.view"),
         submenu: [
            {
               accelerator: "F12",
               click: () => BrowserWindow.getFocusedWindow()?.webContents.toggleDevTools(),
               label: i18n.t("menu.toggleDevTools"),
            },
            { type: "separator" },
            {
               accelerator: "CmdOrCtrl+=",
               click: () => {
                  const wc = BrowserWindow.getFocusedWindow()?.webContents;
                  if (!wc) return;
                  const zoom = wc.getZoomFactor();
                  wc.setZoomFactor(Math.min(zoom + 0.1, 3));
               },
               label: i18n.t("menu.zoomIn"),
            },
            { role: "minimize", label: i18n.t("menu.minimize") },
            { role: "close", label: i18n.t("menu.close") },
            {
               accelerator: "CmdOrCtrl+-",
               click: () => {
                  const wc = BrowserWindow.getFocusedWindow()?.webContents;
                  if (!wc) return;
                  const zoom = wc.getZoomFactor();
                  wc.setZoomFactor(Math.max(zoom - 0.1, 0.25));
               },
               label: i18n.t("menu.zoomOut"),
            },
            {
               accelerator: "CmdOrCtrl+0",
               click: () => {
                  BrowserWindow.getFocusedWindow()?.webContents.setZoomFactor(1);
               },
               label: i18n.t("menu.resetZoom"),
            },
            { type: "separator" },
            { role: "togglefullscreen", label: i18n.t("menu.toggleFullscreen") },
         ],
      },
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
               icon :path.join(VITE_PUBLIC, "menus/en.png"),
               toolTip:"toolTip",
            },
            {
               label: i18n.t("menu.languageOptions.spanish"),
               type: "radio",
               checked: i18n.language === "es",
               click: () => {
                  settingsStore.setLanguage("es");
                  i18n.changeLanguage("es");
               },
                              icon :path.join(VITE_PUBLIC, "menus/es.jpg"),

            },
         ],
      },
      {
         label: i18n.t("menu.help"),
         submenu: [
            {
               click: () => {
                  shell.openExternal("https://github.com/yourusername/your-repository");
               },
               label: i18n.t("menu.developerPortfolio"),
                              icon :path.join(VITE_PUBLIC, "menus/github.png"),

            },
            { type: "separator" },
            {
               click: () => {
                  shell.openExternal("https://github.com/yourusername/your-repository");
               },
               label: i18n.t("menu.developerLinkedIn"),
                              icon :path.join(VITE_PUBLIC, "menus/linkedin.png"),

            },
         ],
      },
   ];
}
