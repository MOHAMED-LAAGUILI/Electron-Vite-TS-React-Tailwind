import { ipcMain } from "electron";
import { todoStore } from "../store/todoStore";

export function registerTodoIpcHandlers() {
   ipcMain.handle("todo:getAll", () => {
      return todoStore.getAll();
   });

   ipcMain.handle("todo:add", (_, todo) => {
      todoStore.add(todo);
      return todo;
   });

   ipcMain.handle("todo:update", (_, id, updates) => {
      todoStore.update(id, updates);
      return todoStore.getAll();
   });

   ipcMain.handle("todo:delete", (_, id) => {
      todoStore.delete(id);
      return todoStore.getAll();
   });

   ipcMain.handle("todo:toggle", (_, id) => {
      todoStore.toggle(id);
      return todoStore.getAll();
   });
}
