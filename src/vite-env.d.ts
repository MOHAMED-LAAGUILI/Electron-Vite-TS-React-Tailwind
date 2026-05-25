/// <reference types="vite/client" />

interface Window {
  darkMode?: {
    toggle: () => Promise<boolean>
    system: () => Promise<void>
    get: () => Promise<boolean>
  }
}
