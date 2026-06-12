import { BrowserWindow } from "electron";
import { RENDERER_DIST, VITE_DEV_SERVER_URL } from "./env-config";
import { mainWindowConfig } from "./window-config";


let win: BrowserWindow | null = null;

export function createWindow() {
   win = new BrowserWindow(mainWindowConfig);

   // When the main window is closed, ensure the activity window is also closed
   win.on("closed", () => {
          
      win = null;
   });

   win.once("ready-to-show", () => {
      win?.show();
   });

   win.webContents.on("did-finish-load", () => {
      win?.webContents.send("main-process-message", new Date().toLocaleString());
   });

   if (VITE_DEV_SERVER_URL) {
      win.loadURL(VITE_DEV_SERVER_URL);
   } else {
      win.loadFile(RENDERER_DIST + "/index.html");
   }
}

export function getMainWindow(): BrowserWindow | null {
   return win;
}

export function closeMainWindow() {
   if (win && !win.isDestroyed()) {
      win.close();
      win = null;
   }
}
