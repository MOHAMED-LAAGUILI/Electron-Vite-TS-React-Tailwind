import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { type BrowserWindowConstructorOptions } from 'electron'
import { VITE_PUBLIC } from './env-config'
import { nativeTheme } from 'electron'
import { APP_INFO } from '../../global/app-info'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const mainWindowConfig: BrowserWindowConstructorOptions = {
  icon: path.join(VITE_PUBLIC, 'icon.png'),
  width: 1100,
  height: 800,
  minWidth: 850,
  minHeight: 650,
  center: true,
  // autoHideMenuBar: true,
  show: false,
  backgroundColor: nativeTheme.shouldUseDarkColors ? '#000000' : '#ffffff',
  //transparent: true,
  alwaysOnTop: true,
  // skipTaskbar: true,
  title: `${APP_INFO.appName}`,
  webPreferences: {
    preload: path.join(__dirname, 'preload.mjs'),
    contextIsolation: true,
    nodeIntegration: false,
    devTools: true,
  },
}


