import { BrowserWindow, MenuItemConstructorOptions, shell } from "electron";

export const electronMenuTemplate: MenuItemConstructorOptions[] = [
   {
      label: "File",
      submenu: [
         {
            accelerator: "F5",
            click: () => BrowserWindow.getFocusedWindow()?.reload(),
            label: "Reload",
         },

         {
            accelerator: "Ctrl+F5",
            click: () => BrowserWindow.getFocusedWindow()?.webContents.reloadIgnoringCache(),
            label: "Force Reload",
         },

         { type: "separator" },
         {
            accelerator: "CmdOrCtrl+Q",
            label: "Quit",
            role: "quit",
         },
      ],
   },

   {
      label: "Edit",
      submenu: [
         { accelerator: "CmdOrCtrl+Z", role: "undo" },
         { accelerator: "CmdOrCtrl+Y", role: "redo" },

         { type: "separator" },

         { accelerator: "CmdOrCtrl+X", role: "cut" },
         { accelerator: "CmdOrCtrl+C", role: "copy" },
         { accelerator: "CmdOrCtrl+V", role: "paste" },

         { type: "separator" },

         { accelerator: "CmdOrCtrl+A", role: "selectAll" },
      ],
   },

   {
      label: "View",
      submenu: [
         {
            accelerator: "F12",
            click: () => BrowserWindow.getFocusedWindow()?.webContents.toggleDevTools(),
            label: "Toggle DevTools",
         },

         { type: "separator" },

         {
            accelerator: "CmdOrCtrl+=",
            click: () => {
               const wc = BrowserWindow.getFocusedWindow()?.webContents;
               if (!wc) return;

               const zoom = wc.getZoomFactor();
               wc.setZoomFactor(Math.min(zoom + 0.1, 3));
            },
            label: "Zoom In",
         },
         { role: "minimize" },
         { role: "close" },
         {
            accelerator: "CmdOrCtrl+-",
            click: () => {
               const wc = BrowserWindow.getFocusedWindow()?.webContents;
               if (!wc) return;

               const zoom = wc.getZoomFactor();
               wc.setZoomFactor(Math.max(zoom - 0.1, 0.25));
            },
            label: "Zoom Out",
         },

         {
            accelerator: "CmdOrCtrl+0",
            click: () => {
               BrowserWindow.getFocusedWindow()?.webContents.setZoomFactor(1);
            },
            label: "Reset Zoom",
         },

         { type: "separator" },

         {
            role: "togglefullscreen",
         },
      ],
   },

   {
      label: "Help",
      submenu: [
         {
            click: () => {
               shell.openExternal("https://github.com/yourusername/your-repository");
            },
            label: "Developer Portfolio",
         },
         { type: "separator" },
         {
            click: () => {
               shell.openExternal("https://github.com/yourusername/your-repository");
            },
            label: "Developer LinkedIn",
         },
      ],
   },
];
