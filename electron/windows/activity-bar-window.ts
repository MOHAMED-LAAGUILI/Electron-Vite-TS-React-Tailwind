import { BrowserWindow, type Rectangle, screen } from "electron";
import { loadRenderer, webPreferences } from "./load-renderer";

const WIDTH = 520;
const HEIGHT = 60; // The bar is 40 px high; the rest is room for its liquid edges.

let window: BrowserWindow | null = null;

/** Nearest position to (x, y) that keeps the whole bar inside `area`. */
export function clampToArea(x: number, y: number, area: Rectangle): [number, number] {
   return [Math.max(area.x, Math.min(x, area.x + area.width - WIDTH)), Math.max(area.y, Math.min(y, area.y + area.height - HEIGHT))];
}

function openActivityBar(): void {
   if (window) return;

   const { workArea } = screen.getPrimaryDisplay();
   const bar = new BrowserWindow({
      alwaysOnTop: true,
      frame: false,
      hasShadow: false,
      height: HEIGHT,
      maximizable: false,
      resizable: false,
      roundedCorners: false,
      show: false,
      skipTaskbar: true,
      transparent: true,
      webPreferences,
      width: WIDTH,
      x: workArea.x + workArea.width - WIDTH,
      y: workArea.y + workArea.height - HEIGHT,
   });
   window = bar;

   // showInactive: appearing must not take the focus away from the main window.
   bar.once("ready-to-show", () => bar.showInactive());
   bar.on("closed", () => {
      window = null;
   });
   bar.on("moved", () => {
      const bounds = bar.getBounds();
      const [x, y] = clampToArea(bounds.x, bounds.y, screen.getDisplayMatching(bounds).workArea);
      if (x !== bounds.x || y !== bounds.y) bar.setPosition(x, y);
   });
   loadRenderer(bar, "activity-bar");
}

export function closeActivityBar(): void {
   window?.close();
}

export function setActivityBarOpen(open: boolean): void {
   if (open) openActivityBar();
   else closeActivityBar();
}
