import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("screenShotAPI", {
   captureScreen: () => ipcRenderer.invoke("SCREENSHOT"),
   getImage: () => ipcRenderer.invoke("get-image-url"),
   saveScreenshot: (data: string) => ipcRenderer.invoke("save-screenshot", data),
});
