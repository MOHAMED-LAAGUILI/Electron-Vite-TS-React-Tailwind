import path from "node:path";

/** Set by vite-plugin-electron while `bun run dev` is running; undefined in a build. */
export const DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;

export const APP_ROOT = path.join(import.meta.dirname, "..");

export const RENDERER_DIR = path.join(APP_ROOT, "dist");
export const PRELOAD_FILE = path.join(import.meta.dirname, "preload.mjs");

/** Resolves a file from `public/`, which Vite copies into the renderer build. */
export function publicFile(...segments: string[]): string {
   return path.join(DEV_SERVER_URL ? path.join(APP_ROOT, "public") : RENDERER_DIR, ...segments);
}
