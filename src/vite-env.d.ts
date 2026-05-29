/// <reference types="vite/client" />

interface Window {
  darkMode?: {
    toggle: () => Promise<boolean>
    system: () => Promise<void>
    get: () => Promise<boolean>
  }
  updateAPI?: {
    checkForUpdates: () => Promise<Record<string, unknown>>
    downloadUpdate: () => Promise<Record<string, unknown>>
    installAndRestart: () => Promise<boolean>
    getCurrentVersion: () => Promise<string>
    onUpdateStatus: (callback: (status: { status: string; info?: Record<string, unknown>; error?: string; progress?: Record<string, unknown> }) => void) => () => void
  }
  systemAPI?: {
    getInfo: () => Promise<Record<string, unknown>>
  }
}
