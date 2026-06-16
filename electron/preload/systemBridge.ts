import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("systemAPI", {
   getInfo: () => ipcRenderer.invoke("system:getInfo"),
});
