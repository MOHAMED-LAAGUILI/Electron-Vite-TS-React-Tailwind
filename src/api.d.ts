/// <reference types="vite/client" />

interface Window {
   /** Exposed by electron/preload.ts. */
   readonly api: import("../shared/ipc").AppApi;
}
