import { Menu } from "electron";
import { getElectronMenuTemplate } from "./menu-config";

export function createApplicationMenu() {
   const menu = Menu.buildFromTemplate(getElectronMenuTemplate());
   Menu.setApplicationMenu(menu);
}
