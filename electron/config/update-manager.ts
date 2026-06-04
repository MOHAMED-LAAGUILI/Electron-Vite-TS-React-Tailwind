import log from 'electron-log'
import { updateElectronApp, UpdateSourceType } from 'update-electron-app'
import { setUpdateNotification } from 'electron-update-notification'

export function setupAutoUpdater() {
  switch (process.platform) {
    case 'darwin':
    case 'win32':
      updateElectronApp({
        updateSource: {
          type: UpdateSourceType.ElectronPublicUpdateService,
          repo: `${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}`
        },
        updateInterval: '1 hour',
        logger: log
      })
      break
    default:
      setUpdateNotification({
        repository: `${process.env.GITHUB_OWNER}/${process.env.GITHUB_REPO}`,
        token: process.env.GITHUB_TOKEN || ''
      })
  }
}
