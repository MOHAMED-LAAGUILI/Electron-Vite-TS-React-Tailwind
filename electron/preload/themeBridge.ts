import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("darkMode", {
   get: () => ipcRenderer.invoke("dark-mode:get"),
   system: () => ipcRenderer.invoke("dark-mode:system"),
   toggle: () => ipcRenderer.invoke("dark-mode:toggle"),
});
