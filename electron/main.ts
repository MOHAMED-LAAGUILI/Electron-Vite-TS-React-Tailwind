import path from "node:path";
import log from "electron-log";
import "./config/update-manager";
import "./config/user-idle";
import { fileURLToPath } from "node:url";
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

// Polyfill for __dirname and __filename in ES modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

global.__filename = __filename;
global.__dirname = __dirname;

app.setAppUserModelId(`${APP_INFO.appName} - ${APP_INFO.version}`);

// Register IPC handlers
registerTodoIpcHandlers();
registerAuthIpcHandlers();
registerDarkModeIpcHandlers();
registerNetworkIpcHandlers();
registerSystemIpcHandlers();
registerLanguageIpcHandlers()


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
   createApplicationMenu();
   createTrayShortcut();
   createWindow();

   Logger({
      appName: `${APP_INFO.appName} App is ready and running!`,
      version: `${APP_INFO.version}.`,
   });

   showNotification("App is ready and running!");
});
