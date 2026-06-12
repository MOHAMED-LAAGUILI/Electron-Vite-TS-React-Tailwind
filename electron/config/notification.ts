import path from "node:path";
import { app, Notification } from "electron";
import { APP_INFO } from "../../global/app-info";
import { VITE_PUBLIC } from "./env-config";
import { getMainWindow } from "./window-manager";

export function showNotification(body?: string) {
   const notification = new Notification({
      body: body,
      icon: path.join(VITE_PUBLIC, "icons/icon.png"),
      silent: true,
      title: APP_INFO.appName,
      urgency: "critical",

      /*
    subtitle: 'Notification from Electron App',
    closeButtonText: 'Close',
    timeoutType: 'default',
    //hasReply: true,
     actions: [ 
      {
        type: 'button',
        text: 'Open Dashboard'
      }
    ]
      */
   });

   notification.show();

   const count = app.getBadgeCount() || 0;
   app.setBadgeCount(count + 1);

   app.on("browser-window-focus", () => {
      app.setBadgeCount(0);
   });

   notification.on("click", () => {
      getMainWindow()?.show();
   });
}
