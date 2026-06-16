import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("todoAPI", {
   add: (todo: { id: string; title: string; description?: string; completed: boolean; createdAt: string; updatedAt: string }) =>
      ipcRenderer.invoke("todo:add", todo),
   delete: (id: string) => ipcRenderer.invoke("todo:delete", id),
   getAll: () => ipcRenderer.invoke("todo:getAll"),
   toggle: (id: string) => ipcRenderer.invoke("todo:toggle", id),
   update: (id: string, updates: Partial<{ title: string; description?: string; completed: boolean }>) =>
      ipcRenderer.invoke("todo:update", id, updates),
});
