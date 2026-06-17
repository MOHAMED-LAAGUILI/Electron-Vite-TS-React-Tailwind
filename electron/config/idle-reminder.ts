import { powerMonitor } from "electron";
import { showNotification } from "./notification";
import { getMainWindow } from "./window-manager";

let isIdle = false;
let lastNotificationAt = 0;
export function IdleReminder() {
   // Trigger idle after 5 minutes (300s)
   const IDLE_THRESHOLD_SECONDS = 5 * 60; // 300 seconds
   const NOTIFICATION_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

   setInterval(() => {
      const idleSeconds = powerMonitor.getSystemIdleTime();
      const now = Date.now();

      if (idleSeconds >= IDLE_THRESHOLD_SECONDS) {
         if (!isIdle) {
            isIdle = true;

            showNotification(`You've been idle for ${idleSeconds}s. Time to take a break or get back to work!`);

            lastNotificationAt = now;

            // send idle event with seconds to renderer so UI can show modal
            getMainWindow()?.webContents.send("user-idle", idleSeconds);
         }

         // Notify every 5 minutes while still idle
         if (now - lastNotificationAt >= NOTIFICATION_INTERVAL_MS) {
            showNotification(`You've been idle for ${Math.floor(idleSeconds / 60)} minute(s).`);

            lastNotificationAt = now;

            getMainWindow()?.show();

            // also send periodic idle update with current idle seconds
            getMainWindow()?.webContents.send("user-idle", idleSeconds);
         }
      } else if (isIdle) {
         isIdle = false;
         lastNotificationAt = 0;

         getMainWindow()?.webContents.send("user-active");
      }
   }, 5000);
}
