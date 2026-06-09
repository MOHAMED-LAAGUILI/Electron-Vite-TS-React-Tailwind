import { Menu } from "electron";
import { electronMenuTemplate } from "./menu-config";

export function createApplicationMenu() {
   const menu = Menu.buildFromTemplate(electronMenuTemplate);
   Menu.setApplicationMenu(menu);
   //  Menu.setApplicationMenu(null)
}
