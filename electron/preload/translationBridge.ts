import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("translationAPI", {
   changeLanguage: (lng: string) => ipcRenderer.send("app-language-changed", lng),
   getLanguage: () => ipcRenderer.invoke("settings:get-language"),
   onLanguageChanged: (callback: (lng: string) => void) =>
      ipcRenderer.on("menu-language-changed", (_event: any, lng: string) => callback(lng)),
});
