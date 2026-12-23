import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { app, shell } from "electron";
import log from "electron-log/main";
import { APP_INFO } from "../../shared/app-info";
import { APP_ROOT } from "./paths";

const APP_ID = "com.mohamedlaaguili.viteelectronapp"; // Same as appId in electron-builder.yml
const DEV_ID = `${APP_ID}.development`; // Separate, so that development cannot mislabel an installed copy

/**
 * Windows takes the name and icon for notifications and the taskbar from the Start menu shortcut that has the app's ID.
 * The installer creates that shortcut for the real app; an unpackaged app has to create its own.
 */
export function setWindowsIdentity(): void {
   if (process.platform !== "win32") return;
   app.setAppUserModelId(app.isPackaged ? APP_ID : DEV_ID);
   if (app.isPackaged) return;

   try {
      writeDevShortcuts();
   } catch (error) {
      log.warn("Could not write the development shortcuts", error);
   }
}

function writeDevShortcuts(): void {
   const programs = path.join(app.getPath("appData"), "Microsoft", "Windows", "Start Menu", "Programs");
   const write = (file: string) => {
      const written = shell.writeShortcutLink(file, {
         appUserModelId: DEV_ID,
         args: `"${APP_ROOT}"`,
         cwd: path.dirname(process.execPath),
         icon: path.join(APP_ROOT, "build", "icon.ico"),
         iconIndex: 0,
         target: process.execPath,
         toastActivatorClsid: app.toastActivatorCLSID,
      });
      if (!written) throw new Error(`Could not write ${file}`);
   };

   // In its own folder, because the installer puts a shortcut with the same name directly in Programs.
   const folder = path.join(programs, `${APP_INFO.name} (development)`);
   fs.mkdirSync(folder, { recursive: true });
   write(path.join(folder, `${APP_INFO.name}.lnk`));

   // Electron insists on a shortcut named after electron.exe and creates it when it is missing or has another ID, target or cwd.
   // Windows would show that name, but ignores hidden shortcuts. A hidden file cannot be overwritten, so remove it first.
   const electronShortcut = path.join(programs, "Electron.lnk");
   fs.rmSync(electronShortcut, { force: true });
   write(electronShortcut);
   execFileSync("attrib", ["+h", electronShortcut], { windowsHide: true });
}
