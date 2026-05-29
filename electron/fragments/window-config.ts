import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { type BrowserWindowConstructorOptions } from 'electron'
import { VITE_PUBLIC } from './env-config'
import { nativeTheme } from 'electron'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

export const mainWindowConfig: BrowserWindowConstructorOptions = {
  icon: path.join(VITE_PUBLIC, 'icon.ico'),
  width: 900,
  height: 700,
  minWidth: 850,
  minHeight: 650,
  center: true,
  show: false,
  backgroundColor: nativeTheme.shouldUseDarkColors ? '#000000' : '#ffffff',
  title: 'My Electron App',
  webPreferences: {
    preload: path.join(__dirname, 'preload.mjs'),
    contextIsolation: true,
    nodeIntegration: false,
    
  },
}
