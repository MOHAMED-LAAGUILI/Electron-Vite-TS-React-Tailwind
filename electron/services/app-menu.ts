import { app, Menu, type MenuItemConstructorOptions } from "electron";
import { APP_INFO } from "../../shared/app-info";
import i18n from "../core/i18n";
import { openExternal } from "../core/security";
import { onSettingsChanged } from "./settings";
import { languageMenu, themeMenu } from "./settings-menu";

function buildTemplate(): MenuItemConstructorOptions[] {
   const t = i18n.t;
   const separator: MenuItemConstructorOptions = { type: "separator" };
   const developerItems: MenuItemConstructorOptions[] = app.isPackaged
      ? []
      : [
           { accelerator: "F5", label: t("menu.reload"), role: "reload" },
           { accelerator: "CmdOrCtrl+F5", label: t("menu.forceReload"), role: "forceReload" },
           { accelerator: "F12", label: t("menu.toggleDevTools"), role: "toggleDevTools" },
           separator,
        ];

   return [
      {
         label: t("menu.file"),
         submenu: [
            { label: t("menu.close"), role: "close" },
            { label: t("menu.quit"), role: "quit" },
         ],
      },
      {
         label: t("menu.edit"),
         submenu: [
            { label: t("menu.undo"), role: "undo" },
            { label: t("menu.redo"), role: "redo" },
            separator,
            { label: t("menu.cut"), role: "cut" },
            { label: t("menu.copy"), role: "copy" },
            { label: t("menu.paste"), role: "paste" },
            separator,
            { label: t("menu.selectAll"), role: "selectAll" },
         ],
      },
      {
         label: t("menu.view"),
         submenu: [
            ...developerItems,
            { label: t("menu.zoomIn"), role: "zoomIn" },
            { label: t("menu.zoomOut"), role: "zoomOut" },
            { label: t("menu.resetZoom"), role: "resetZoom" },
            separator,
            { label: t("menu.minimize"), role: "minimize" },
            { label: t("menu.toggleFullscreen"), role: "togglefullscreen" },
         ],
      },
      languageMenu(),
      themeMenu(),
      {
         label: t("menu.help"),
         submenu: [
            { click: () => openExternal(APP_INFO.homepage), label: t("menu.sourceCode") },
            { click: () => openExternal(`${APP_INFO.homepage}/issues`), label: t("menu.reportIssue") },
         ],
      },
   ];
}

export function createAppMenu(): void {
   const rebuild = () => Menu.setApplicationMenu(Menu.buildFromTemplate(buildTemplate()));
   onSettingsChanged(rebuild);
   rebuild();
}
