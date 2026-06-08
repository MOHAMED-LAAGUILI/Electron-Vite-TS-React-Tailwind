import { app, Menu, Tray } from "electron"
import { VITE_PUBLIC } from "./env-config"
import path from "node:path"
import { APP_INFO } from "../../global/app-info"

export function TrayShortcut() {

  const tray = new Tray(path.join(VITE_PUBLIC, 'icon.png') )
 
const contextMenu = Menu.buildFromTemplate([
  {
    label: "Open Dashboard",
    click: () => {
      // action
    }
  },
  { type: "separator" },
  {
    label: "Launch on Startup",
    type: "checkbox",
    checked: true,
  },
  { type: "separator" },
  {
    label: "Quit",
    click: () => app.quit(),
  },
])
    //contextMenu.items[2].checked = true

  tray.setToolTip(APP_INFO.appName)
  tray.setContextMenu(contextMenu)
  tray.on('click', () => {})
    
  app.on('window-all-closed', () => {
   tray.destroy()
  })
}
