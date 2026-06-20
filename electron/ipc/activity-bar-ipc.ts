import { ipcMain } from "electron";
import { closeActivityBarWindow } from "../config/activity-bar-window";

export function registerActivityBarIpcHandlers(): void {
   ipcMain.on("activity-bar:close", () => {
      closeActivityBarWindow();
   });
}
