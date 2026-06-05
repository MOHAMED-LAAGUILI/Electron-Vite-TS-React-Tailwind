/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_GITHUB_OWNER: string
  readonly VITE_GITHUB_REPO: string
  readonly VITE_GITHUB_TOKEN?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}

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
