import { app, BrowserWindow, nativeTheme } from "electron";
import { APP_INFO } from "../../shared/app-info";
import { publicFile } from "../core/paths";
import { closeActivityBar } from "./activity-bar-window";
import { loadRenderer, webPreferences } from "./load-renderer";

let window: BrowserWindow | null = null;

/** Matches --background in src/index.css. It shows before the first paint, and as a thin line below the menu bar on scaled displays. */
const backgroundColor = () => (nativeTheme.shouldUseDarkColors ? "#1f1e1d" : "#faf9f5");

function createMainWindow(): BrowserWindow {
   const created = new BrowserWindow({
      backgroundColor: backgroundColor(),
      height: 800,
      icon: publicFile("icons", "256x256.png"),
      minHeight: 600,
      minWidth: 800,
      show: false,
      title: APP_INFO.name,
      webPreferences,
      width: 1100,
   });
   created.once("ready-to-show", () => created.show());
   created.on("closed", () => {
      window = null;
      // The floating bar would otherwise keep the app running with no main window.
      if (process.platform !== "darwin") closeActivityBar();
   });
   loadRenderer(created);
   return created;
}

export function showMainWindow(): void {
   if (!window) {
      window = createMainWindow();
      return;
   }
   if (window.isMinimized()) window.restore();
   window.show();
   window.focus();
}

/** Shows progress on the taskbar button: from 0 to 1, "busy" when the end is unknown, or null for none. */
export function setTaskbarProgress(progress: number | "busy" | null): void {
   // Electron reads a value above 1 as busy, and a negative one as none.
   window?.setProgressBar(progress === "busy" ? 2 : (progress ?? -1));
}

export function getMainWindow(): BrowserWindow | null {
   return window;
}

export function registerMainWindowEvents(): void {
   app.on("activate", showMainWindow);
   nativeTheme.on("updated", () => window?.setBackgroundColor(backgroundColor()));
   app.on("second-instance", showMainWindow);
   app.on("window-all-closed", () => {
      if (process.platform !== "darwin") app.quit();
   });
}
