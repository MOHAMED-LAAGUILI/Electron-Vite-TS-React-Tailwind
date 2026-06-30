import "./polyfills";

import { optimizer } from "@electron-toolkit/utils";
import { app, BrowserWindow } from "electron";
import log from "electron-log";
import { APP_INFO } from "../global/app-info";
import { createActivityBarWindow } from "./config/activity-bar-window";
import { IdleReminder } from "./config/idle-reminder";
import { createApplicationMenu } from "./config/menu-manager";
import { showNotification } from "./config/notification";
import { createTrayShortcut } from "./config/tray-shortcut";
import { initUpdater } from "./config/update-manager";
import { closeMainWindow, createWindow } from "./config/window-manager";
import { registerActivityBarIpcHandlers } from "./ipc/activity-bar-ipc";
import { registerAuthIpcHandlers } from "./ipc/auth-ipc";
import { registerLanguageIpcHandlers } from "./ipc/lang-ipc";
import { registerNetworkIpcHandlers } from "./ipc/network-ipc";
import { registerScreenShotIpcHandlers } from "./ipc/screenshot-ipc";
import { registerSystemIpcHandlers } from "./ipc/system-ipc";
import { registerThemeIpcHandlers } from "./ipc/theme-ipc";
import { registerTodoIpcHandlers } from "./ipc/todo-ipc";

app.setAppUserModelId(`${APP_INFO.appName} - ${APP_INFO.version}`);

app.on("window-all-closed", () => {
   if (process.platform !== "darwin") {
      closeMainWindow();
      app.quit();
   }
});

app.on("activate", () => {
   if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
   }
});

app.on("before-quit", () => {});

process.on('unhandledRejection', () => {
  process.exit(1)
})

process.on("uncaughtException", err => {
   console.log("uncaughtException: ", err);
   log.info(`uncaughtException: ${err}`);
});

app.whenReady().then(() => {
   //IPC handlers
   registerActivityBarIpcHandlers();
   registerTodoIpcHandlers();
   registerAuthIpcHandlers();
   registerThemeIpcHandlers();
   registerNetworkIpcHandlers();
   registerSystemIpcHandlers();
   registerLanguageIpcHandlers();
   registerScreenShotIpcHandlers();

   optimizer.registerFramelessWindowIpc();

   // main processes
   createWindow();
   createActivityBarWindow();
   createApplicationMenu();
   createTrayShortcut();
   IdleReminder();
   initUpdater();

   /*
   //logs
   Logger({
      appName: `${APP_INFO.appName}`,
      version: `v ${APP_INFO.version}.`,
   });
   */

   // notification
   showNotification("App is ready & running!");
});
