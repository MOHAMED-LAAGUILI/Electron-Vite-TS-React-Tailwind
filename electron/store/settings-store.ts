import { app } from "electron";
import Store from "electron-store";
import { toLanguage } from "../../shared/i18n";
import { type Settings, settingsPatchSchema } from "../../shared/schemas";

/** `launchAtLogin` is not stored, because the operating system owns it. */
export type StoredSettings = Omit<Settings, "launchAtLogin">;

const store = new Store<Record<string, unknown>>({ name: "settings" });
const { activityBar, language, primaryColor, sidebarCollapsed, theme } = settingsPatchSchema.shape;

export const settingsStore = {
   get(): StoredSettings {
      return {
         activityBar: activityBar.safeParse(store.get("activityBar")).data ?? true,
         language: language.safeParse(store.get("language")).data ?? toLanguage(app.getLocale()),
         primaryColor: primaryColor.safeParse(store.get("primaryColor")).data ?? "clay",
         sidebarCollapsed: sidebarCollapsed.safeParse(store.get("sidebarCollapsed")).data ?? false,
         theme: theme.safeParse(store.get("theme")).data ?? "system",
      };
   },
   update(patch: Partial<StoredSettings>): void {
      store.set(patch);
   },
};
