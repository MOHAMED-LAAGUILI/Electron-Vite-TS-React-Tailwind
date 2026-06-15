import { contextBridge, ipcRenderer } from "electron";

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld("ipcRenderer", {
   invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
      const [channel, ...omit] = args;
      return ipcRenderer.invoke(channel, ...omit);
   },
   off(...args: Parameters<typeof ipcRenderer.off>) {
      const [channel, ...omit] = args;
      return ipcRenderer.off(channel, ...omit);
   },
   on(...args: Parameters<typeof ipcRenderer.on>) {
      const [channel, listener] = args;
      return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args));
   },
   send(...args: Parameters<typeof ipcRenderer.send>) {
      const [channel, ...omit] = args;
      return ipcRenderer.send(channel, ...omit);
   },

   // You can expose other APTs you need here.
   // ...
});

// Expose todo API
contextBridge.exposeInMainWorld("todoAPI", {
   add: (todo: { id: string; title: string; description?: string; completed: boolean; createdAt: string; updatedAt: string }) =>
      ipcRenderer.invoke("todo:add", todo),
   delete: (id: string) => ipcRenderer.invoke("todo:delete", id),
   getAll: () => ipcRenderer.invoke("todo:getAll"),
   toggle: (id: string) => ipcRenderer.invoke("todo:toggle", id),
   update: (id: string, updates: Partial<{ title: string; description?: string; completed: boolean }>) =>
      ipcRenderer.invoke("todo:update", id, updates),
});

// Expose auth API
contextBridge.exposeInMainWorld("authAPI", {
   getUser: () => ipcRenderer.invoke("auth:getUser"),
   isAuthenticated: () => ipcRenderer.invoke("auth:isAuthenticated"),
   login: (user: { id?: string; email?: string; name?: string }) => ipcRenderer.invoke("auth:login", user),
   logout: () => ipcRenderer.invoke("auth:logout"),
});

// Expose dark mode API
contextBridge.exposeInMainWorld("darkMode", {
   get: () => ipcRenderer.invoke("dark-mode:get"),
   system: () => ipcRenderer.invoke("dark-mode:system"),
   toggle: () => ipcRenderer.invoke("dark-mode:toggle"),
});

// Expose network status API
contextBridge.exposeInMainWorld("netStatus", {
   isOnline: () => ipcRenderer.invoke("net:isOnline"),
   onStatusChange: (callback: (isOnline: boolean) => void) => {
      const listener = (_event: Electron.IpcRendererEvent, isOnline: boolean) => callback(isOnline);
      ipcRenderer.on("net:status", listener);
      return () => ipcRenderer.removeListener("net:status", listener);
   },
});

// Expose system info API
contextBridge.exposeInMainWorld("systemAPI", {
   getInfo: () => ipcRenderer.invoke("system:getInfo"),
});

// Expose 18n API
contextBridge.exposeInMainWorld("translationAPI", {
   changeLanguage: (lng: string) => ipcRenderer.send("app-language-changed", lng),
   getLanguage: () => ipcRenderer.invoke("settings:get-language"),
   onLanguageChanged: (callback: (lng: string) => void) => ipcRenderer.on("menu-language-changed", (_event, lng) => callback(lng)),
});

// Expose Screenshot API
contextBridge.exposeInMainWorld("screenShotAPI", {
   captureScreen: () => ipcRenderer.invoke("SCREENSHOT"),
   getImage: () => ipcRenderer.invoke("get-image-url"),
   saveScreenshot: (data: string) => ipcRenderer.invoke("save-screenshot", data),
});
