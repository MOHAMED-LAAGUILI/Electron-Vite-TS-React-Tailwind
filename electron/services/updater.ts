import { EventEmitter } from "node:events";
import { setTimeout as wait } from "node:timers/promises";
import { app } from "electron";
import log from "electron-log/main";
import electronUpdater from "electron-updater";
import type { UpdateCheck, UpdateState } from "../../shared/ipc";
import i18n from "../core/i18n";
import { broadcast } from "../ipc/broadcast";
import { setTaskbarProgress, showMainWindow } from "../windows/main-window";
import { notify } from "./notifications";

const CHECK_INTERVAL_MS = 60 * 60 * 1000;
/** Long enough to read that the app is about to close and restart. */
const RESTART_NOTICE_MS = 2000;

const changes = new EventEmitter<{ changed: [] }>();
let state: UpdateState = { status: "none" };

export function getUpdate(): UpdateState {
   return state;
}

/** Lets native UI such as the tray rebuild itself. Windows get "updates:changed" instead. */
export function onUpdateChanged(listener: () => void): void {
   changes.on("changed", listener);
}

function setState(next: UpdateState): void {
   state = next;
   broadcast("updates:changed", state);
   changes.emit("changed");
   if (state.status === "downloading") setTaskbarProgress(state.percent / 100);
   else setTaskbarProgress(state.status === "installing" ? "busy" : null);
}

/** Looks for a newer release, and announces each new version once. */
export async function checkForUpdate(): Promise<UpdateCheck> {
   if (!app.isPackaged) return "unsupported";
   if (state.status === "downloading" || state.status === "installing") return "available";

   // The updater logs why a check failed.
   const result = await electronUpdater.autoUpdater.checkForUpdates().catch(() => "unreachable" as const);
   if (result === "unreachable") return result;
   if (!result?.isUpdateAvailable) return "latest";

   const { version } = result.updateInfo;
   const isNew = state.status === "none" || state.version !== version;
   setState({ status: "available", version });
   if (isNew) notify(i18n.t("update.available", { version }), () => void installUpdate());
   return "available";
}

/** Downloads the update, installs it without questions and starts the new version. The window shows the progress. */
export async function installUpdate(): Promise<void> {
   if (state.status !== "available") return;
   const { version } = state;
   const { autoUpdater } = electronUpdater;

   // The click may have come from the tray or a notification.
   showMainWindow();
   setState({ percent: 0, status: "downloading", version });
   try {
      await autoUpdater.downloadUpdate();
      setState({ status: "installing", version });
      await wait(RESTART_NOTICE_MS);
      autoUpdater.quitAndInstall(true, true);
   } catch (error) {
      log.error("Update failed", error);
      setState({ status: "available", version });
      // A notification, because the user may have switched to another app during the download.
      notify(i18n.t("update.failed"));
   }
}

/** Checks now and then every hour. Does nothing in development, where there is no installed app to replace. */
export function startUpdater(): void {
   if (!app.isPackaged) return;

   const { autoUpdater } = electronUpdater;
   autoUpdater.logger = log;
   autoUpdater.autoDownload = false;
   // The updater also reports failures as events, and an "error" event without a listener would be thrown.
   autoUpdater.on("error", () => undefined);
   autoUpdater.on("download-progress", progress => {
      const percent = Math.floor(progress.percent);
      if (state.status === "downloading" && state.percent !== percent) setState({ ...state, percent });
   });

   void checkForUpdate();
   setInterval(checkForUpdate, CHECK_INTERVAL_MS);
}
