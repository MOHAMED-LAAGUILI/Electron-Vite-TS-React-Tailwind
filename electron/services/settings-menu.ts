import type { MenuItemConstructorOptions } from "electron";
import { LANGUAGE_NAMES, LANGUAGES, type Language } from "../../shared/i18n";
import { THEMES } from "../../shared/schemas";
import i18n from "../core/i18n";
import { publicFile } from "../core/paths";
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

export function themeMenu(): MenuItemConstructorOptions {
   const settings = getSettings();
   return {
      label: i18n.t("theme.title"),
      submenu: THEMES.map(theme => ({
         checked: theme === settings.theme,
         click: () => void updateSettings({ theme }),
         label: i18n.t(`theme.${theme}`),
         type: "radio",
      })),
   };
}
