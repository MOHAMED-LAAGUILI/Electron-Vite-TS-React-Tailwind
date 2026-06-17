import { app, dialog } from "electron";
import log from "electron-log";
import { autoUpdater, type ProgressInfo, type UpdateDownloadedEvent } from "electron-updater";

const CHECK_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

let intervalId: NodeJS.Timeout | undefined;

const configureUpdater = (): void => {
   log.transports.file.level = "info";

   autoUpdater.logger = log;
   autoUpdater.autoDownload = true;
   autoUpdater.autoInstallOnAppQuit = true;

   // Enable only when intentionally testing updates locally
   autoUpdater.forceDevUpdateConfig = !app.isPackaged;
};

const checkForUpdates = (): void => {
   void autoUpdater.checkForUpdates();
};

const formatBytes = (bytes: number): string => {
   if (bytes <= 0) {
      return "0 B";
   }

   const units = ["B", "KB", "MB", "GB", "TB"];
   const exponent = Math.floor(Math.log(bytes) / Math.log(1024));

   return `${(bytes / 1024 ** exponent).toFixed(2)} ${units[exponent]}`;
};

const onCheckingForUpdate = (): void => {
   log.info("[Updater] Checking for updates...");
};

const onUpdateAvailable = ({ version }: { version: string }): void => {
   log.info(`[Updater] Update available: ${version}`);
};

const onUpdateNotAvailable = ({ version }: { version: string }): void => {
   log.info(`[Updater] No updates available. Current version: ${version}`);
};

const onDownloadProgress = (progress: ProgressInfo): void => {
   log.info(
      `[Updater] Download progress: ${progress.percent.toFixed(2)}% (${formatBytes(progress.transferred)} / ${formatBytes(progress.total)})`
   );
};

const onUpdateDownloaded = async ({ version }: UpdateDownloadedEvent): Promise<void> => {
   log.info(`[Updater] Update downloaded: ${version}`);

   const { response } = await dialog.showMessageBox({
      buttons: ["Restart Now", "Later"],
      cancelId: 1,
      defaultId: 0,
      detail: "The application must restart to complete the update.",
      message: `Version ${version} has been downloaded.`,
      noLink: true,
      title: "Update Ready",
      type: "info",
   });

   if (response !== 0) {
      return;
   }

   log.info("[Updater] Installing update...");
   autoUpdater.quitAndInstall(false, true);
};

const onError = (error: Error): void => {
   log.error("[Updater] Update error", error);
};

const registerEvents = (): void => {
   autoUpdater.on("checking-for-update", onCheckingForUpdate);
   autoUpdater.on("update-available", onUpdateAvailable);
   autoUpdater.on("update-not-available", onUpdateNotAvailable);
   autoUpdater.on("download-progress", onDownloadProgress);
   autoUpdater.on("update-downloaded", onUpdateDownloaded);
   autoUpdater.on("error", onError);
};

const unregisterEvents = (): void => {
   autoUpdater.off("checking-for-update", onCheckingForUpdate);
   autoUpdater.off("update-available", onUpdateAvailable);
   autoUpdater.off("update-not-available", onUpdateNotAvailable);
   autoUpdater.off("download-progress", onDownloadProgress);
   autoUpdater.off("update-downloaded", onUpdateDownloaded);
   autoUpdater.off("error", onError);
};

export const initUpdater = (): void => {
   if (!app.isPackaged) {
      log.info("[Updater] Development mode - skipping update checks");
      return;
   }

   configureUpdater();
   registerEvents();

   checkForUpdates();

   intervalId = setInterval(checkForUpdates, CHECK_INTERVAL_MS);
};

export const destroyUpdater = (): void => {
   if (intervalId) {
      clearInterval(intervalId);
      intervalId = undefined;
   }

   unregisterEvents();
};
