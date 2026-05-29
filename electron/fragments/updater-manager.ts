import { BrowserWindow, app } from 'electron'
import { autoUpdater } from 'electron-updater'
import type { UpdateInfo, ProgressInfo } from 'electron-updater'

// Configure auto-updater
autoUpdater.autoDownload = false
autoUpdater.autoInstallOnAppQuit = true
autoUpdater.forceDevUpdateConfig = false // Disable in development until releases are published

// Configure auto-updater feed URL for GitHub releases
autoUpdater.setFeedURL({
  provider: 'github',
  owner: 'MOHAMED-LAAGUILI',
  repo: 'Electron-Vite-TS-React-Tailwind',
})

// Auto-updater event handlers
autoUpdater.on('checking-for-update', () => {
  console.log('Checking for update...')
  sendUpdateStatus({ status: 'checking' })
})

autoUpdater.on('update-available', (info: UpdateInfo) => {
  console.log('Update available:', info)
  sendUpdateStatus({ status: 'available', info })
})

autoUpdater.on('update-not-available', (info: UpdateInfo) => {
  console.log('Update not available:', info)
  sendUpdateStatus({ status: 'not-available', info })
})

autoUpdater.on('error', (err: Error) => {
  console.error('Update error:', err)
  sendUpdateStatus({ status: 'error', error: err.message })
})

autoUpdater.on('download-progress', (progress: ProgressInfo) => {
  console.log('Download progress:', progress)
  sendUpdateStatus({ status: 'downloading', progress })
})

autoUpdater.on('update-downloaded', (info: UpdateInfo) => {
  console.log('Update downloaded:', info)
  sendUpdateStatus({ status: 'downloaded', info })
})

function sendUpdateStatus(data: { status: string; info?: UpdateInfo; error?: string; progress?: ProgressInfo }) {
  BrowserWindow.getAllWindows().forEach(window => {
    window.webContents.send('update-status', data)
  })
}

export function setupAutoUpdater() {
  // Check for updates when app is ready (only in production)
  app.whenReady().then(() => {
    if (app.isPackaged) {
      // Delay initial check to avoid checking on every dev reload
      setTimeout(() => {
        autoUpdater.checkForUpdates().catch(err => {
          console.error('Initial update check failed:', err)
        })
      }, 5000)
    }
  })

  // Check for updates when app is activated (macOS, only in production)
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0 && app.isPackaged) {
      autoUpdater.checkForUpdates().catch(err => {
        console.error('Activate update check failed:', err)
      })
    }
  })
}

export function getAutoUpdater() {
  return autoUpdater
}
