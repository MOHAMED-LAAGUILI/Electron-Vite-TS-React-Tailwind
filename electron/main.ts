import { app, BrowserWindow } from 'electron'
import { createWindow, closeMainWindow } from './fragments/window-manager'
import { createApplicationMenu } from './fragments/menu-manager'
import { registerTodoIpcHandlers } from './ipc/todo-ipc'
import { registerAuthIpcHandlers } from './ipc/auth-ipc'
import { registerDarkModeIpcHandlers } from './ipc/dark-mode-ipc'
import { registerNetworkIpcHandlers } from './ipc/network-ipc'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import updateElectronApp from 'update-electron-app'
//require('update-electron-app')()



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


app.whenReady().then(() => {

  createApplicationMenu()
  createWindow()
})
