import { contextBridge, ipcRenderer } from "electron";

// Expose raw ipcRenderer helpers with limited surface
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
      const [channel, listener] = args as any;
      return ipcRenderer.on(channel, (event: any, ...args: any[]) => listener(event, ...args));
   },
   send(...args: Parameters<typeof ipcRenderer.send>) {
      const [channel, ...omit] = args;
      return ipcRenderer.send(channel, ...omit);
   },
});
