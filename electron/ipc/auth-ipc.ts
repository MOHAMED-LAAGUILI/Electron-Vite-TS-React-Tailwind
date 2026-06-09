import { ipcMain } from "electron";
import { authStore } from "../store/authStore";

export function registerAuthIpcHandlers() {
   ipcMain.handle("auth:getUser", () => {
      return authStore.getUser();
   });

   ipcMain.handle("auth:login", (_, user) => {
      authStore.setUser(user);
      return user;
   });

   ipcMain.handle("auth:logout", () => {
      authStore.clearUser();
      return null;
   });

   ipcMain.handle("auth:isAuthenticated", () => {
      return authStore.isAuthenticated();
   });
}
