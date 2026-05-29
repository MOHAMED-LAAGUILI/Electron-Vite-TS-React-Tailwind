import { ipcMain } from 'electron'
import { autoUpdater } from 'electron-updater'

export function registerUpdateIpcHandlers() {
  // Check for updates
  ipcMain.handle('update:checkForUpdates', async () => {
    try {
      return await autoUpdater.checkForUpdatesAndNotify()
    } catch (error) {
      console.error('Error checking for updates:', error)
      throw error
    }
  })

  // Download update
  ipcMain.handle('update:downloadUpdate', async () => {
    try {
      return await autoUpdater.downloadUpdate()
    } catch (error) {
      console.error('Error downloading update:', error)
      throw error
    }
  })

  // Install and restart
  ipcMain.handle('update:installAndRestart', () => {
    try {
      autoUpdater.quitAndInstall()
      return true
    } catch (error) {
      console.error('Error installing update:', error)
      throw error
    }
  })

  // Get current version
  ipcMain.handle('update:getCurrentVersion', () => {
    return autoUpdater.currentVersion
  })
}
