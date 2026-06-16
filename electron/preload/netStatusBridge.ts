import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("netStatus", {
   isOnline: () => ipcRenderer.invoke("net:isOnline"),
   onStatusChange: (callback: (isOnline: boolean) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, isOnline: boolean) => callback(isOnline);
      ipcRenderer.on("net:status", listener);
      return () => ipcRenderer.removeListener("net:status", listener);
   },
});
