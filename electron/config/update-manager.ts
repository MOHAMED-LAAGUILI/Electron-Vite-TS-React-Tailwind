import log from 'electron-log'
import { updateElectronApp, UpdateSourceType } from 'update-electron-app'
import { setUpdateNotification } from 'electron-update-notification'
import { APP_INFO } from '../../global/app-info'

export function setupAutoUpdater() {
  switch (process.platform) {
    case 'darwin':
    case 'win32':
      updateElectronApp({
        updateSource: {
          type: UpdateSourceType.ElectronPublicUpdateService,
          repo: `${APP_INFO.github.owner}/${APP_INFO.github.repo}`
        },
        updateInterval: '1 hour',
        logger: log
      })
      break
    default:
      setUpdateNotification({
        repository: `${APP_INFO.github.owner}/${APP_INFO.github.repo}`,
        token: `${APP_INFO.github.token}`|| ''
      })
  }
}

