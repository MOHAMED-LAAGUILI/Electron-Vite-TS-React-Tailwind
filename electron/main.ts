import "./polyfills";
import log from "electron-log";
import "./config/update-manager";
import "./config/idle-reminder";
import { app, BrowserWindow } from "electron";
import { APP_INFO } from "../global/app-info";
import { Logger } from "./config/logger";
import { createApplicationMenu } from "./config/menu-manager";
import { showNotification } from "./config/notification";
import { closeMainWindow, createWindow } from "./config/window-manager";
import { registerAuthIpcHandlers } from "./ipc/auth-ipc";
import { registerDarkModeIpcHandlers } from "./ipc/dark-mode-ipc";
import { registerNetworkIpcHandlers } from "./ipc/network-ipc";
import { registerSystemIpcHandlers } from "./ipc/system-ipc";
import { registerTodoIpcHandlers } from "./ipc/todo-ipc";
import { createTrayShortcut } from "./config/tray-shortcut";
import { registerLanguageIpcHandlers } from "./ipc/lang-ipc";
import { registerScreenShotIpcHandlers } from "./ipc/screenshot-ipc";
import { Test } from "./config/test";

app.setAppUserModelId(`${APP_INFO.appName} - ${APP_INFO.version}`);

// Register IPC handlers
registerTodoIpcHandlers();
registerAuthIpcHandlers();
registerDarkModeIpcHandlers();
registerNetworkIpcHandlers();
registerSystemIpcHandlers();
registerLanguageIpcHandlers();
registerScreenShotIpcHandlers();


app.on("window-all-closed", () => {
   if (process.platform !== "darwin") {
      app.quit();
      closeMainWindow();
   }
});

app.on("activate", () => {
   if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
   }
});

//app.on("before-quit", () => {});

process.on("uncaughtException", function (err) {
   console.log("uncaughtException: ", err);
   log.info(`uncaughtException: ${err}`);
});


app.whenReady().then(() => {
   //main processes
   createApplicationMenu();
   createTrayShortcut();
   createWindow();
   
   Test();

   Logger({
      appName: `${APP_INFO.appName}`,
      version: `v ${APP_INFO.version}.`,
   });

   showNotification("App is ready & running!");
});
