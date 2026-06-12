import { app, BrowserWindow, ipcMain, net } from "electron";
import { showNotification } from "../config/notification";

export function registerNetworkIpcHandlers() {
   ipcMain.handle("net:isOnline", () => {
      return net.isOnline();
   });

   // Function to send network status to all windows
   const sendNetworkStatus = (isOnline: boolean) => {
      const windows = BrowserWindow.getAllWindows();
      windows.forEach(win => {
         if (!win.isDestroyed()) {
            win.webContents.send("net:status", isOnline);
         }
      });
   };

   // Poll network status every 2 seconds as backup
   let previousOnlineStatus = net.isOnline();
   setInterval(() => {
      const currentStatus = net.isOnline();
      if (currentStatus !== previousOnlineStatus) {
         previousOnlineStatus = currentStatus;
         sendNetworkStatus(currentStatus);
         showNotification(`Network status changed: ${currentStatus ? "Online" : "Offline"}`);
      }
   }, 2000);

   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   app.on("online" as any, () => {
      previousOnlineStatus = true;
      sendNetworkStatus(true);
   });

   // eslint-disable-next-line @typescript-eslint/no-explicit-any
   app.on("offline" as any, () => {
      previousOnlineStatus = false;
      sendNetworkStatus(false);
   });

   // Send initial status when window is created
   app.on("browser-window-created", (_, window) => {
      window.webContents.on("did-finish-load", () => {
         const status = net.isOnline();
         previousOnlineStatus = status;
         window.webContents.send("net:status", status);
      });
   });
}
