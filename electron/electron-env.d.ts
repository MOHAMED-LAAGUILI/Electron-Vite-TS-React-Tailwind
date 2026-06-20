/// <reference types="vite-plugin-electron/electron-env" />

declare namespace NodeJS {
   interface ProcessEnv {
      /**
       * The built directory structure
       *
       * ```tree
       * ├─┬─┬ dist
       * │ │ └── index.html
       * │ │
       * │ ├─┬ dist-electron
       * │ │ ├── main.js
       * │ │ └── preload.js
       * │
       * ```
       */
      APP_ROOT: string;
      /** /dist/ or /public/ */
      VITE_PUBLIC: string;
   }
}

// Used in Renderer process, expose in `preload.ts`
interface Window {
   ipcRenderer: {
      on(
         channel: string,
         listener: (event: import("electron").IpcRendererEvent, ...args: unknown[]) => void
      ): import("electron").IpcRenderer;
      off(
         channel: string,
         listener: (event: import("electron").IpcRendererEvent, ...args: unknown[]) => void
      ): import("electron").IpcRenderer;
      send(channel: string, ...args: unknown[]): void;
      invoke(channel: string, ...args: unknown[]): Promise<unknown>;
   };

   todoAPI: {
      getAll: () => Promise<Todo[]>;
      add: (todo: Todo) => Promise<Todo>;
      update: (id: string, updates: Partial<Todo>) => Promise<Todo[]>;
      delete: (id: string) => Promise<Todo[]>;
      toggle: (id: string) => Promise<Todo[]>;
   };

   authAPI: {
      getUser: () => Promise<{ id?: string; email?: string; name?: string } | null>;
      login: (user: { id?: string; email?: string; name?: string }) => Promise<{ id?: string; email?: string; name?: string }>;
      logout: () => Promise<null>;
      isAuthenticated: () => Promise<boolean>;
   };

   darkMode?: {
      toggle: () => Promise<boolean>;
      system: () => Promise<void>;
      get: () => Promise<boolean>;
   };

   systemAPI?: {
      getInfo: () => Promise<Record<string, unknown>>;
   };

   translationAPI?: {
      onLanguageChanged?: (cb: (lng: string) => void) => void;
      changeLanguage?: (lng: string) => void;
      getLanguage: () => Promise<string | null>;
   };

   screenShotAPI?: {
      captureScreen: () => Promise<string | null>;
      saveScreenshot: (file: string) => Promise<void>;
   };

   activityBarAPI?: {
      close: () => void;
   };
}
