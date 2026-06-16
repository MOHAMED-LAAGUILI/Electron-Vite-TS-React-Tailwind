import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("authAPI", {
   getUser: () => ipcRenderer.invoke("auth:getUser"),
   isAuthenticated: () => ipcRenderer.invoke("auth:isAuthenticated"),
   login: (user: { id?: string; email?: string; name?: string }) => ipcRenderer.invoke("auth:login", user),
   logout: () => ipcRenderer.invoke("auth:logout"),
});
