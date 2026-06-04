import { type MenuItemConstructorOptions, shell } from 'electron'

export const electronMenuTemplate: MenuItemConstructorOptions[] = [
  {
    label: 'File',
    submenu: [
      { role: 'quit' },
    ],
  },
  {
    label: 'Edit',
    submenu: [
      { role: 'undo' },
      { role: 'redo' },
      { type: 'separator' },
      { role: 'cut' },
      { role: 'copy' },
      { role: 'paste' },
      { role: 'selectAll' },
    ],
  },
  {
    label: 'View',
    submenu: [
      { role: 'reload' },
      { role: 'forceReload' },
      { role: 'toggleDevTools' },
      { type: 'separator' },
      { role: 'resetZoom' },
      { role: 'zoomIn' },
      { role: 'zoomOut' },
      { type: 'separator' },
      { role: 'togglefullscreen' },
    ],
  },
  {
    label: 'Window',
    submenu: [
      { role: 'minimize' },
      { type: 'separator' },
      { role: 'zoom' },
      { role: 'close' },
    ],
  },
  {
    label: 'Help',
    submenu: [
      {
        label: 'About',
        click: () => {
          shell.openExternal('https://github.com/yourusername/My Electron App')
        },
      },
      { type: 'separator' },

       {
        label: 'Github',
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
          shell.openExternal('https://github.com')
        },
      },
    ],
  },

  
]
