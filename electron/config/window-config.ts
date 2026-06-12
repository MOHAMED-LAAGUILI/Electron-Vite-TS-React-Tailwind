import path from "node:path";
import { fileURLToPath } from "node:url";
import { type BrowserWindowConstructorOptions, nativeTheme } from "electron";
import { APP_INFO } from "../../global/app-info";
import { VITE_PUBLIC } from "./env-config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export const mainWindowConfig: BrowserWindowConstructorOptions = {
   backgroundColor: nativeTheme.shouldUseDarkColors ? "#000000" : "#ffffff",
   center: true,
   focusable: true,
   height: 800,
   width: 1100,
   icon: path.join(VITE_PUBLIC, "icons/icon.png"),
   minHeight: 650,
   minWidth: 850,
   roundedCorners: true,
   show: false,
   thickFrame: true,
   title: `${APP_INFO.appName}`,
    /* You can use *titleBarOverlay: true* to use the original Windows controls */
   // titleBarOverlay: true,
   webPreferences: {
      contextIsolation: true,
      devTools: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.mjs"),
      sandbox: true,
      webSecurity: true,
     // offscreen: true

   },
   
   //alwaysOnTop: true,
   // autoHideMenuBar: true,
   //transparent: true,
   // skipTaskbar: true,
   /*
    titleBarOverlay: {
    color: "#eee",
    symbolColor: "#ffffff",
    height: 40,
  },
 titleBarStyle: 'hidden',
  trafficLightPosition: { x: 10, y: 10 }, 
  titleBarOverlay: {
    color: "#1e293b",
    symbolColor: "#ffffff",
    height: 40,
  },
   */
};
