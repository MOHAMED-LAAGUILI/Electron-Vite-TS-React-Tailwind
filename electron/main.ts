import { app, BrowserWindow } from 'electron'
import { createWindow, closeMainWindow } from './fragments/window-manager'
import { createApplicationMenu } from './fragments/menu-manager'
import { setupAutoUpdater } from './fragments/updater-manager'
import { registerTodoIpcHandlers } from './ipc/todo-ipc'
import { registerAuthIpcHandlers } from './ipc/auth-ipc'
import { registerDarkModeIpcHandlers } from './ipc/dark-mode-ipc'
import { registerNetworkIpcHandlers } from './ipc/network-ipc'
import { registerSystemIpcHandlers } from './ipc/system-ipc'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { updateElectronApp, UpdateSourceType } from 'update-electron-app'
import log from 'electron-log';
import { config as dotenvConfig } from "dotenv";

dotenvConfig({
  path: path.resolve(process.cwd(), ".env"),
});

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

// Setup auto-updater
setupAutoUpdater()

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


app.whenReady().then(() => {

  createApplicationMenu()
  createWindow()

  updateElectronApp({
  updateSource: {
    type: UpdateSourceType.ElectronPublicUpdateService,
    repo: `${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}`
  },
  updateInterval: '1 hour',
  logger: log
})
})
