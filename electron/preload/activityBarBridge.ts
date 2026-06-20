import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("activityBarAPI", {
   close: () => ipcRenderer.send("activity-bar:close"),
});
