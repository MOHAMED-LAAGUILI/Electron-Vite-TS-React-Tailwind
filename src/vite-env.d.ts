/// <reference types="vite/client" />

interface Window {
  darkMode?: {
    toggle: () => Promise<boolean>
    system: () => Promise<void>
    get: () => Promise<boolean>
  }
  systemAPI?: {
    getInfo: () => Promise<Record<string, unknown>>
  }
}
