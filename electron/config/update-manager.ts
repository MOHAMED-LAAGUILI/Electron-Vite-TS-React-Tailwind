import log from "electron-log";
import { setUpdateNotification } from "electron-update-notification";
import { autoUpdater } from "electron-updater";
import { UpdateSourceType, updateElectronApp } from "update-electron-app";
import { APP_INFO } from "../../global/app-info";

switch (process.platform) {
   case "darwin":
   case "win32":
      updateElectronApp({
         logger: log,
         updateInterval: "1 hour",
         updateSource: {
            repo: `${APP_INFO.github.owner}/${APP_INFO.github.repo}`,
            type: UpdateSourceType.ElectronPublicUpdateService,
         },
      });
      break;
   default:
      setUpdateNotification({
         repository: `${APP_INFO.github.owner}/${APP_INFO.github.repo}`,
         token: `${APP_INFO.github.token}` || "",
      });

      log.transports.file.level = "info";
      autoUpdater.logger = log;
      autoUpdater.checkForUpdatesAndNotify();
}
