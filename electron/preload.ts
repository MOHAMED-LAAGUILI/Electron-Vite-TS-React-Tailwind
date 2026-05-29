import { ipcRenderer, contextBridge } from 'electron'

// --------- Expose some API to the Renderer process ---------
contextBridge.exposeInMainWorld('ipcRenderer', {
  on(...args: Parameters<typeof ipcRenderer.on>) {
    const [channel, listener] = args
    return ipcRenderer.on(channel, (event, ...args) => listener(event, ...args))
  },
  off(...args: Parameters<typeof ipcRenderer.off>) {
    const [channel, ...omit] = args
    return ipcRenderer.off(channel, ...omit)
  },
  send(...args: Parameters<typeof ipcRenderer.send>) {
    const [channel, ...omit] = args
    return ipcRenderer.send(channel, ...omit)
  },
  invoke(...args: Parameters<typeof ipcRenderer.invoke>) {
    const [channel, ...omit] = args
    return ipcRenderer.invoke(channel, ...omit)
  },

  // You can expose other APTs you need here.
  // ...
})

// Expose todo API
contextBridge.exposeInMainWorld('todoAPI', {
  getAll: () => ipcRenderer.invoke('todo:getAll'),
  add: (todo: { id: string; title: string; description?: string; completed: boolean; createdAt: string; updatedAt: string }) => ipcRenderer.invoke('todo:add', todo),
  update: (id: string, updates: Partial<{ title: string; description?: string; completed: boolean }>) => ipcRenderer.invoke('todo:update', id, updates),
  delete: (id: string) => ipcRenderer.invoke('todo:delete', id),
  toggle: (id: string) => ipcRenderer.invoke('todo:toggle', id),
})

// Expose auth API
contextBridge.exposeInMainWorld('authAPI', {
  getUser: () => ipcRenderer.invoke('auth:getUser'),
  login: (user: { id?: string; email?: string; name?: string }) => ipcRenderer.invoke('auth:login', user),
  logout: () => ipcRenderer.invoke('auth:logout'),
  isAuthenticated: () => ipcRenderer.invoke('auth:isAuthenticated'),
})

// Expose dark mode API
contextBridge.exposeInMainWorld('darkMode', {
  toggle: () => ipcRenderer.invoke('dark-mode:toggle'),
  system: () => ipcRenderer.invoke('dark-mode:system'),
  get: () => ipcRenderer.invoke('dark-mode:get'),
})

// Expose network status API
contextBridge.exposeInMainWorld('netStatus', {
  isOnline: () => ipcRenderer.invoke('net:isOnline'),
  onStatusChange: (callback: (isOnline: boolean) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, isOnline: boolean) => callback(isOnline)
    ipcRenderer.on('net:status', listener)
    return () => ipcRenderer.removeListener('net:status', listener)
  },
})

// Expose update API
contextBridge.exposeInMainWorld('updateAPI', {
  checkForUpdates: () => ipcRenderer.invoke('update:checkForUpdates'),
  downloadUpdate: () => ipcRenderer.invoke('update:downloadUpdate'),
  installAndRestart: () => ipcRenderer.invoke('update:installAndRestart'),
  getCurrentVersion: () => ipcRenderer.invoke('update:getCurrentVersion'),
  onUpdateStatus: (callback: (status: { status: string; info?: Record<string, unknown>; error?: string; progress?: Record<string, unknown> }) => void) => {
    const listener = (_event: Electron.IpcRendererEvent, data: { status: string; info?: Record<string, unknown>; error?: string; progress?: Record<string, unknown> }) => callback(data)
    ipcRenderer.on('update-status', listener)
    return () => ipcRenderer.removeListener('update-status', listener)
  },
})

// Expose system info API
contextBridge.exposeInMainWorld('systemAPI', {
  getInfo: () => ipcRenderer.invoke('system:getInfo'),
})


