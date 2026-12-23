import { type MenuItemConstructorOptions, screen } from "electron";
import { LANGUAGE_NAMES, LANGUAGES, type Language } from "../../shared/i18n";
import { THEMES, type Theme } from "../../shared/schemas";
import i18n from "../core/i18n";
import { publicFile } from "../core/paths";
import { broadcast } from "../ipc/broadcast";
import { getMainWindow } from "../windows/main-window";
import { getSettings, updateSettings } from "./settings";

const FLAGS: Record<Language, string> = { en: "en.png", es: "es.jpg", fr: "fr.png" };

/** Submenus that the application menu and the tray have in common. */
export function languageMenu(): MenuItemConstructorOptions {
   const { language } = getSettings();
   return {
      label: i18n.t("menu.language"),
      submenu: LANGUAGES.map(code => ({
         checked: code === language,
         click: () => void updateSettings({ language: code }),
         icon: publicFile("menus", FLAGS[code]),
         label: LANGUAGE_NAMES[code],
         type: "radio",
      })),
   };
}

/** Lets the main window change the theme, so that it can animate the change. Without a visible window it changes right away. */
function pickTheme(theme: Theme): void {
   const window = getMainWindow();
   if (!window?.isVisible() || window.isMinimized() || window.webContents.isLoading()) {
      void updateSettings({ theme });
      return;
   }
   const cursor = screen.getCursorScreenPoint();
   const page = window.getContentBounds();
   const zoom = window.webContents.getZoomFactor();
   const within = (value: number, max: number) => Math.min(Math.max(value, 0), max) / zoom;
   broadcast("theme:requested", { theme, x: within(cursor.x - page.x, page.width), y: within(cursor.y - page.y, page.height) });
}

export function themeMenu(): MenuItemConstructorOptions {
   const settings = getSettings();
   return {
      label: i18n.t("theme.title"),
      submenu: THEMES.map(theme => ({
         checked: theme === settings.theme,
         click: () => pickTheme(theme),
         label: i18n.t(`theme.${theme}`),
         type: "radio",
      })),
   };
}
