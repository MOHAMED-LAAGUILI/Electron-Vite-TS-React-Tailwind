

import { BrowserWindow, MenuItemConstructorOptions, shell } from 'electron'

export const electronMenuTemplate: MenuItemConstructorOptions[] = [
  {
    label: 'File',
    submenu: [
      {
        label: 'Reload',
        accelerator: 'CmdOrCtrl+R',
        click: () => BrowserWindow.getFocusedWindow()?.reload(),
      },
      { type: 'separator' },
      {
        label: 'Quit',
        accelerator: 'CmdOrCtrl+Q',
        role: 'quit',
      },
    ],
  },

  {
    label: 'Edit',
    submenu: [
      { role: 'undo', accelerator: 'CmdOrCtrl+Z' },
      { role: 'redo', accelerator: 'CmdOrCtrl+Y' },

      { type: 'separator' },

      { role: 'cut', accelerator: 'CmdOrCtrl+X' },
      { role: 'copy', accelerator: 'CmdOrCtrl+C' },
      { role: 'paste', accelerator: 'CmdOrCtrl+V' },

      { type: 'separator' },

      { role: 'selectAll', accelerator: 'CmdOrCtrl+A' },
    ],
  },

  {
    label: 'View',
    submenu: [
      {
        label: 'Reload',
        accelerator: 'F5',
        click: () => BrowserWindow.getFocusedWindow()?.reload(),
      },

      {
        label: 'Force Reload',
        accelerator: 'Ctrl+F5',
        click: () =>
          BrowserWindow.getFocusedWindow()?.webContents.reloadIgnoringCache(),
      },

      { type: 'separator' },

      {
        label: 'Toggle DevTools',
        accelerator: 'F12',
        click: () =>
          BrowserWindow.getFocusedWindow()?.webContents.toggleDevTools(),
      },

      { type: 'separator' },

      {
        label: 'Zoom In',
        accelerator: 'CmdOrCtrl+=',
        click: () => {
          const wc = BrowserWindow.getFocusedWindow()?.webContents
          if (!wc) return

          const zoom = wc.getZoomFactor()
          wc.setZoomFactor(Math.min(zoom + 0.1, 3))
        },
      },

      {
        label: 'Zoom Out',
        accelerator: 'CmdOrCtrl+-',
        click: () => {
          const wc = BrowserWindow.getFocusedWindow()?.webContents
          if (!wc) return

          const zoom = wc.getZoomFactor()
          wc.setZoomFactor(Math.max(zoom - 0.1, 0.25))
        },
      },

      {
        label: 'Reset Zoom',
        accelerator: 'CmdOrCtrl+0',
        click: () => {
          BrowserWindow.getFocusedWindow()?.webContents.setZoomFactor(1)
        },
      },

      { type: 'separator' },

      {
        role: 'togglefullscreen',
      },
    ],
  },

  {
    label: 'Window',
    submenu: [
      { role: 'minimize' },
      { role: 'close' },
    ],
  },

  {
    label: 'Help',
    submenu: [
      {
        label: 'GitHub 1',
        click: () => {
                    /*
          const githubWindow = new BrowserWindow({
            width: 1200,
            height: 800,
            center: true,
            title: 'GitHub',
          })
           githubWindow.loadURL('https://github.com')
           */
          shell.openExternal(
            'https://github.com/yourusername/your-repository',
          )
        },
      },
            { type: 'separator' },
{
        label: 'GitHub 2',
        click: () => {
          const githubWindow = new BrowserWindow({
            width: 1200,
            height: 800,
            center: true,
            title: 'GitHub',
          })
           githubWindow.loadURL('https://github.com')
        
          
        },
      },
    ],
  },
]