import { BrowserWindow } from 'electron'
import { mainWindowConfig } from './window-config'
import { VITE_DEV_SERVER_URL, RENDERER_DIST } from './env-config'

let win: BrowserWindow | null = null

export function createWindow() {
  win = new BrowserWindow(mainWindowConfig)

  win.once('ready-to-show', () => {
    win?.show()
  
  })

  win.webContents.on('did-finish-load', () => {
    win?.webContents.send('main-process-message', new Date().toLocaleString())
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(RENDERER_DIST + '/index.html')
  }


}

export function getMainWindow(): BrowserWindow | null {
  return win
}



export function closeMainWindow() {
  if (win && !win.isDestroyed()) {
    win.close()
    win = null
  }
}



