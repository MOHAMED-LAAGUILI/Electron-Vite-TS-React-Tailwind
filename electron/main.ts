import { app, nativeTheme } from "electron";
import log from "electron-log/main";
import { handleAppScheme, registerAppScheme } from "./core/app-protocol";
import { initI18n } from "./core/i18n";
import { hardenApp } from "./core/security";
import { setWindowsIdentity } from "./core/windows-identity";
import { registerIpcHandlers } from "./ipc";
import { createAppMenu } from "./services/app-menu";
import { enableContextMenu } from "./services/context-menu";
import { startIdleMonitor } from "./services/idle";
import { createTray } from "./services/tray";
import { startUpdater } from "./services/updater";
import { settingsStore } from "./store/settings-store";
import { setActivityBarOpen } from "./windows/activity-bar-window";
import { registerMainWindowEvents, showMainWindow } from "./windows/main-window";

async function start(): Promise<void> {
   await app.whenReady();
   hardenApp();
   handleAppScheme();
   await initI18n();

   const { activityBar, theme } = settingsStore.get();
   nativeTheme.themeSource = theme;

   registerIpcHandlers();
   createAppMenu();
   enableContextMenu();
   showMainWindow();
   setActivityBarOpen(activityBar);
   createTray();
   startIdleMonitor();
   startUpdater();
}

log.errorHandler.startCatching({ showDialog: false });

if (app.requestSingleInstanceLock()) {
   setWindowsIdentity();
   registerAppScheme();
   registerMainWindowEvents();
   start().catch(error => {
      log.error("Startup failed", error);
      app.exit(1);
   });
} else {
   app.quit();
}
