import path from "node:path";
import { fileURLToPath } from "node:url";
import { BrowserWindow, screen } from "electron";
import { RENDERER_DIST, VITE_DEV_SERVER_URL } from "./env-config";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

let activityBarWin: BrowserWindow | null = null;

export function createActivityBarWindow(): void {
   if (activityBarWin && !activityBarWin.isDestroyed()) return;

   const { x: areaX, y: areaY, width: areaW, height: areaH } = screen.getPrimaryDisplay().workArea;
   const winWidth = 460;
   const winHeight = 40;

   // Bottom-right corner with a small margin
   const margin = 0;
   const startX = areaX + areaW - winWidth - margin;
   const startY = areaY + areaH - winHeight - margin;

   activityBarWin = new BrowserWindow({
      alwaysOnTop: true,
      frame: false,
      hasShadow: false,
      height: winHeight,
      movable: true,
      resizable: false,
      roundedCorners: false,
      show: false,
      skipTaskbar: true,
      transparent: true,
      webPreferences: {
         contextIsolation: true,
         devTools: false,
         nodeIntegration: false,
         preload: path.join(__dirname, "preload.mjs"),
         sandbox: true,
         webSecurity: true,
      },
      width: winWidth,
      x: startX,
      y: startY,
   });

   activityBarWin.once("ready-to-show", () => {
      activityBarWin?.show();
   });

   activityBarWin.on("closed", () => {
      activityBarWin = null;
   });

   // Clamp position to the work area so the bar can never leave the visible desktop
   activityBarWin.on("move", () => {
      const win = activityBarWin;
      if (!win || win.isDestroyed()) return;

      const { x: areaX, y: areaY, width: areaW, height: areaH } = screen.getPrimaryDisplay().workArea;

      const [wx, wy] = win.getPosition();
      const clampedX = Math.max(areaX, Math.min(wx, areaX + areaW - winWidth));
      const clampedY = Math.max(areaY, Math.min(wy, areaY + areaH - winHeight));

      if (wx !== clampedX || wy !== clampedY) {
         win.setPosition(clampedX, clampedY, false);
      }
   });

   if (VITE_DEV_SERVER_URL) {
      activityBarWin.loadURL(`${VITE_DEV_SERVER_URL}#activity-bar`);
   } else {
      activityBarWin.loadFile(`${RENDERER_DIST}/index.html`, { hash: "activity-bar" });
   }
}

export function getActivityBarWindow(): BrowserWindow | null {
   return activityBarWin;
}

export function isActivityBarVisible(): boolean {
   return activityBarWin !== null && !activityBarWin.isDestroyed();
}

export function toggleActivityBarWindow(): void {
   if (isActivityBarVisible()) {
      closeActivityBarWindow();
   } else {
      createActivityBarWindow();
   }
}

export function closeActivityBarWindow(): void {
   if (activityBarWin && !activityBarWin.isDestroyed()) {
      activityBarWin.close();
      activityBarWin = null;
   }
}
