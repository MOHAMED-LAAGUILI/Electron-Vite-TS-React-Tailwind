import path from "node:path";
import { app, Notification } from "electron";

import { APP_INFO } from "../../global/app-info";
import { VITE_PUBLIC } from "./env-config";
import { getMainWindow } from "./window-manager";

export function showNotification(body?: string) {
   const notification = new Notification({
      actions: [
         {
            text: "Open Dashboard",
            type: "button",
         },
         {
            text: "Dismiss",
            type: "button",
         },
      ],
      body,

      // macOS only
      closeButtonText: "Close",
      icon: path.join(VITE_PUBLIC, "icons/icon.png"),
      silent: true,

      subtitle: "Notification from Electron App",
      title: APP_INFO.appName,
      urgency: "critical",
   });

   notification.show();

   const count = app.getBadgeCount() || 0;
   app.setBadgeCount(count + 1);

   notification.on("click", () => {
      const win = getMainWindow();
      win?.show();
      win?.focus();
   });

   notification.on("action", (_event, index) => {
      switch (index) {
         case 0: {
            const win = getMainWindow();
            win?.show();
            win?.focus();
            break;
         }

         case 1:
            notification.close();
            break;
      }
   });

   app.once("browser-window-focus", () => {
      app.setBadgeCount(0);
   });
}
