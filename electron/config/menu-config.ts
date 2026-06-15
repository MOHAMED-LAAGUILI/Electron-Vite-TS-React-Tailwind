import path from "node:path";
import { BrowserWindow, type MenuItemConstructorOptions, shell } from "electron";
import { settingsStore } from "../store/settingsStore";
import { VITE_PUBLIC } from "./env-config";
import i18n from "./localization";

export function getElectronMenuTemplate(): MenuItemConstructorOptions[] {
   //  const isMac = process.platform === 'darwin'
   const t = i18n.t.bind(i18n);
   return [
      {
         label: t("menu.file"),
         submenu: [
            {
               accelerator: "F5",
               click: () => BrowserWindow.getFocusedWindow()?.reload(),
               label: t("menu.reload"),
            },
            {
               accelerator: "Ctrl+F5",
               click: () => BrowserWindow.getFocusedWindow()?.webContents.reloadIgnoringCache(),
               label: t("menu.forceReload"),
            },
            { type: "separator" },
            {
               accelerator: "CmdOrCtrl+Q",
               label: t("menu.quit"),
               role: "quit",
            },
         ],
      },
      {
         label: t("menu.edit"),
         submenu: [
            { accelerator: "CmdOrCtrl+Z", label: t("menu.undo"), role: "undo" },
            { accelerator: "CmdOrCtrl+Y", label: t("menu.redo"), role: "redo" },
            { type: "separator" },
            { accelerator: "CmdOrCtrl+X", label: t("menu.cut"), role: "cut" },
            { accelerator: "CmdOrCtrl+C", label: t("menu.copy"), role: "copy" },
            { accelerator: "CmdOrCtrl+V", label: t("menu.paste"), role: "paste" },
            { type: "separator" },
            { accelerator: "CmdOrCtrl+A", label: t("menu.selectAll"), role: "selectAll" },
         ],
      },
      {
         label: t("menu.view"),
         submenu: [
            {
               accelerator: "F12",
               click: () => BrowserWindow.getFocusedWindow()?.webContents.toggleDevTools(),
               label: t("menu.toggleDevTools"),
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
               label: t("menu.zoomIn"),
            },
            { label: t("menu.minimize"), role: "minimize" },
            { label: t("menu.close"), role: "close" },
            {
               accelerator: "CmdOrCtrl+-",
               click: () => {
                  const wc = BrowserWindow.getFocusedWindow()?.webContents;
                  if (!wc) return;
                  const zoom = wc.getZoomFactor();
                  wc.setZoomFactor(Math.max(zoom - 0.1, 0.25));
               },
               label: t("menu.zoomOut"),
            },
            {
               accelerator: "CmdOrCtrl+0",
               click: () => {
                  BrowserWindow.getFocusedWindow()?.webContents.setZoomFactor(1);
               },
               label: t("menu.resetZoom"),
            },
            { type: "separator" },
            { label: t("menu.toggleFullscreen"), role: "togglefullscreen" },
         ],
      },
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
               toolTip: "toolTip",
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
         label: t("menu.help"),
         submenu: [
            {
               click: () => {
                  shell.openExternal("https://github.com/yourusername/your-repository");
               },
               icon: path.join(VITE_PUBLIC, "menus/github.png"),
               label: t("menu.developerPortfolio"),
            },
            { type: "separator" },
            {
               click: () => {
                  shell.openExternal("https://github.com/yourusername/your-repository");
               },
               icon: path.join(VITE_PUBLIC, "menus/linkedin.png"),
               label: t("menu.developerLinkedIn"),
            },
         ],
      },
   ];
}
