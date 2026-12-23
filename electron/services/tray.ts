import { app, Menu, Tray } from "electron";
import { APP_INFO } from "../../shared/app-info";
import i18n from "../core/i18n";
import { publicFile } from "../core/paths";
import { showMainWindow } from "../windows/main-window";
import { getSettings, onSettingsChanged, updateSettings } from "./settings";
import { languageMenu, themeMenu } from "./settings-menu";
import { getUpdate, installUpdate, onUpdateChanged } from "./updater";

// Module scope on purpose: a garbage-collected Tray disappears from the taskbar.
let tray: Tray | null = null;

function buildMenu(): Menu {
   const { activityBar, launchAtLogin } = getSettings();
   const update = getUpdate();
   return Menu.buildFromTemplate([
      { click: showMainWindow, label: i18n.t("menu.open", { app: APP_INFO.name }) },
      ...(update.status === "available"
         ? [{ click: () => void installUpdate(), label: i18n.t("update.install", { version: update.version }) }]
         : []),
      { type: "separator" },
      languageMenu(),
      themeMenu(),
      {
         checked: launchAtLogin,
         click: ({ checked }) => void updateSettings({ launchAtLogin: checked }),
         label: i18n.t("settings.launchAtLogin"),
         type: "checkbox",
      },
      {
         checked: activityBar,
         click: ({ checked }) => void updateSettings({ activityBar: checked }),
         label: i18n.t("settings.activityBar"),
         type: "checkbox",
      },
      { type: "separator" },
      { click: () => app.quit(), label: i18n.t("menu.quit") },
   ]);
}

export function createTray(): void {
   tray = new Tray(publicFile("icons", "32x32.png"));
   tray.setToolTip(APP_INFO.name);
   tray.on("click", showMainWindow);

   const rebuild = () => tray?.setContextMenu(buildMenu());
   onSettingsChanged(rebuild);
   onUpdateChanged(rebuild);
   rebuild();
}
