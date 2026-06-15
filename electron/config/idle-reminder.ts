import { powerMonitor } from "electron";
import { showNotification } from "./notification";
import { getMainWindow } from "./window-manager";

//import log from "electron-log";

let isIdle = false;

setInterval(() => {
   const idleSeconds = powerMonitor.getSystemIdleTime();

   if (idleSeconds >= 60 && !isIdle) {
      isIdle = true;

      //log.info(`User idle for ${idleSeconds} seconds`);
      showNotification(`You've been idle for ${idleSeconds}. Time to take a break or get back to work! `);
      getMainWindow()?.webContents.send("user-idle");
      getMainWindow()?.show();
      getMainWindow()?.focus();
   }

   if (idleSeconds < 60 && isIdle) {
      isIdle = false;

      //log.info("User active again");
      getMainWindow()?.webContents.send("user-active");
   }
}, 5000);
