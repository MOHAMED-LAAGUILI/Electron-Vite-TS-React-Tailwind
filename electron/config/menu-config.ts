import { BrowserWindow, MenuItemConstructorOptions, shell } from "electron";
import i18n from "./localization";
import { settingsStore } from "../store/settingsStore";
import path from "node:path";
import { VITE_PUBLIC } from "./env-config";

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
            { accelerator: "CmdOrCtrl+Z", role: "undo", label: t("menu.undo") },
            { accelerator: "CmdOrCtrl+Y", role: "redo", label: t("menu.redo") },
            { type: "separator" },
            { accelerator: "CmdOrCtrl+X", role: "cut", label: t("menu.cut") },
            { accelerator: "CmdOrCtrl+C", role: "copy", label: t("menu.copy") },
            { accelerator: "CmdOrCtrl+V", role: "paste", label: t("menu.paste") },
            { type: "separator" },
            { accelerator: "CmdOrCtrl+A", role: "selectAll", label: t("menu.selectAll") },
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
            { role: "minimize", label: t("menu.minimize") },
            { role: "close", label: t("menu.close") },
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
            { role: "togglefullscreen", label: t("menu.toggleFullscreen") },
         ],
      },
      {
         label: t("menu.language"),                        
         submenu: [
            {
               label: t("menu.languageOptions.english"),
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
               label: t("menu.languageOptions.spanish"),
               type: "radio",
               checked: i18n.language === "es",
               click: () => {
                  settingsStore.setLanguage("es");
                  i18n.changeLanguage("es");
               },
                              icon :path.join(VITE_PUBLIC, "menus/es.jpg"),

            },
            {
               label: t("menu.languageOptions.french"),
               type: "radio",
               checked: i18n.language === "fr",
               click: () => {
                  settingsStore.setLanguage("fr");
                  i18n.changeLanguage("fr");
               },
                           icon :path.join(VITE_PUBLIC, "menus/fr.png"),
                           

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
               label: t("menu.developerPortfolio"),
                              icon :path.join(VITE_PUBLIC, "menus/github.png"),

            },
            { type: "separator" },
            {
               click: () => {
                  shell.openExternal("https://github.com/yourusername/your-repository");
               },
               label: t("menu.developerLinkedIn"),
                              icon :path.join(VITE_PUBLIC, "menus/linkedin.png"),

            },
         ],
      },
   ];
}
