import type { BrowserWindow, WebPreferences } from "electron";
import { APP_ORIGIN } from "../core/app-protocol";
import { DEV_SERVER_URL, PRELOAD_FILE } from "../core/paths";

/** Shared by every window. Isolation, sandbox and web security are Electron defaults, stated so nobody removes them by accident. */
export const webPreferences: WebPreferences = {
   contextIsolation: true,
   nodeIntegration: false,
   preload: PRELOAD_FILE,
   sandbox: true,
   webSecurity: true,
};

export function loadRenderer(window: BrowserWindow, hash = ""): void {
   const url = new URL(DEV_SERVER_URL ?? `${APP_ORIGIN}/index.html`);
   url.hash = hash;
   void window.loadURL(url.href);
}
