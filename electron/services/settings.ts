import { EventEmitter } from "node:events";
import { app, nativeTheme } from "electron";
import type { Settings, SettingsPatch } from "../../shared/schemas";
import i18n from "../core/i18n";
import { broadcast } from "../ipc/broadcast";
import { settingsStore } from "../store/settings-store";
import { setActivityBarOpen } from "../windows/activity-bar-window";

const changes = new EventEmitter<{ changed: [] }>();

export function getSettings(): Settings {
   return { ...settingsStore.get(), launchAtLogin: app.getLoginItemSettings().openAtLogin };
}

/** Lets native UI such as the menu and tray rebuild itself. Windows get "settings:changed" instead. */
export function onSettingsChanged(listener: () => void): void {
   changes.on("changed", listener);
}

/** The one way to change a setting, wherever the change comes from: a window, the menu or the tray. */
export async function updateSettings({ launchAtLogin, ...patch }: SettingsPatch): Promise<Settings> {
   settingsStore.update(patch);

   if (launchAtLogin !== undefined) app.setLoginItemSettings({ openAtLogin: launchAtLogin });
   // Also flips prefers-color-scheme in every window, which is all the renderer's CSS needs.
   if (patch.theme) nativeTheme.themeSource = patch.theme;
   if (patch.language) await i18n.changeLanguage(patch.language);
   if (patch.activityBar !== undefined) setActivityBarOpen(patch.activityBar);

   const settings = getSettings();
   broadcast("settings:changed", settings);
   changes.emit("changed");
   return settings;
}
