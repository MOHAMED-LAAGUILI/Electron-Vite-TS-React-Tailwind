import { dialog } from "electron";
import log from "electron-log";
import { autoUpdater } from "electron-updater";

class UpdaterService {
   private readonly CHECK_INTERVAL = 1000 * 60 * 60; // 1 hour

   public init(): void {
      this.configure();
      this.registerEvents();

      // Initial check
      autoUpdater.checkForUpdates();

      // Periodic checks
      setInterval(() => {
         autoUpdater.checkForUpdates();
      }, this.CHECK_INTERVAL);
   }

   private configure(): void {
      log.transports.file.level = "info";

      autoUpdater.logger = log;

      // Automatically download updates when found
      autoUpdater.autoDownload = true;

      // Install downloaded updates when app quits
      autoUpdater.autoInstallOnAppQuit = true;

      // Optional: allow prerelease versions
      // autoUpdater.allowPrerelease = false;
   }

   private registerEvents(): void {
      autoUpdater.on("checking-for-update", () => {
         log.info("[Updater] Checking for updates...");
      });

      autoUpdater.on("update-available", info => {
         log.info(`[Updater] Update available: ${info.version}`);
      });

      autoUpdater.on("update-not-available", info => {
         log.info(`[Updater] No updates available. Current version: ${info.version}`);
      });

      autoUpdater.on("download-progress", progress => {
         log.info(
            `[Updater] Download progress: ${progress.percent.toFixed(2)}% (${this.formatBytes(progress.transferred)} / ${this.formatBytes(
               progress.total
            )})`
         );
      });

      autoUpdater.on("update-downloaded", async info => {
         log.info(`[Updater] Update downloaded: ${info.version}`);

         const result = await dialog.showMessageBox({
            buttons: ["Restart Now", "Later"],
            cancelId: 1,
            defaultId: 0,
            detail: "The application needs to restart to complete the update.",
            message: `Version ${info.version} has been downloaded.`,
            noLink: true,
            title: "Update Ready",
            type: "info",
         });

         if (result.response === 0) {
            log.info("[Updater] Installing update...");

            autoUpdater.quitAndInstall(
               false, // isSilent
               true // isForceRunAfter
            );
         }
      });

      autoUpdater.on("error", error => {
         log.error("[Updater] Error:", error);
      });
   }

   private formatBytes(bytes: number): string {
      if (bytes === 0) {
         return "0 B";
      }

      const k = 1024;
      const sizes = ["B", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));

      return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
   }
}

export const updaterService = new UpdaterService();
export default updaterService;
