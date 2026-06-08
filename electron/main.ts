import path from 'node:path'
import { app, BrowserWindow } from 'electron'
import { createWindow, closeMainWindow } from './config/window-manager'
import { createApplicationMenu } from './config/menu-manager'
import { registerTodoIpcHandlers } from './ipc/todo-ipc'
import { registerAuthIpcHandlers } from './ipc/auth-ipc'
import { registerDarkModeIpcHandlers } from './ipc/dark-mode-ipc'
import { registerNetworkIpcHandlers } from './ipc/network-ipc'
import { registerSystemIpcHandlers } from './ipc/system-ipc'
import { fileURLToPath } from 'node:url'
import { setupAutoUpdater } from './config/update-manager'
import { showNotification } from './config/notification'
import { APP_INFO } from '../global/app-info'
import { TrayShortcut } from './config/tray-shortcut'


// Polyfill for __dirname and __filename in ES modules
const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

global.__filename = __filename
global.__dirname = __dirname

// Register IPC handlers

registerTodoIpcHandlers()
registerAuthIpcHandlers()
registerDarkModeIpcHandlers()
registerNetworkIpcHandlers()
registerSystemIpcHandlers()


app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
    closeMainWindow()
  }

})



app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

process.on('uncaughtException', function(err){
  console.log("uncaughtException: ", err)
})


app.setAppUserModelId(APP_INFO.appName)

app.whenReady().then(() => {

  createApplicationMenu()
  createWindow()
  setupAutoUpdater()
  TrayShortcut()
  

  showNotification('App is ready and running!')
})
