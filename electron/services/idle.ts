import { powerMonitor } from "electron";
import i18n from "../core/i18n";
import { broadcast } from "../ipc/broadcast";
import { notify } from "./notifications";

const IDLE_AFTER_SECONDS = 5 * 60;
const POLL_INTERVAL_MS = 15_000;

/** Reminds the user once each time they go idle, and tells the windows when that state changes. */
export function startIdleMonitor(): void {
   let wasIdle = false;

   setInterval(() => {
      const isIdle = powerMonitor.getSystemIdleTime() >= IDLE_AFTER_SECONDS;
      if (isIdle === wasIdle) return;
      wasIdle = isIdle;
      broadcast("idle:changed", isIdle);
      if (isIdle) notify(i18n.t("idle.description"));
   }, POLL_INTERVAL_MS);
}
