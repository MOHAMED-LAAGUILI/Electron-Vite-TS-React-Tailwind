import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import electron from "vite-plugin-electron/simple";
import { defineConfig } from "vitest/config";

/** Strict policy for the built app. Development needs Vite's inline scripts and websocket, so it is left out there. */
const contentSecurityPolicy: Plugin = {
   apply: "build",
   name: "content-security-policy",
   transformIndexHtml: () => [
      {
         attrs: {
            content: [
               "default-src 'none'",
               "script-src 'self'",
               "style-src 'self' 'unsafe-inline'", // Radix UI and sonner add <style> elements
               "img-src 'self' blob: data:",
               "font-src 'self'",
               "connect-src 'self'",
               "base-uri 'none'",
               "form-action 'none'",
            ].join("; "),
            "http-equiv": "Content-Security-Policy",
         },
         injectTo: "head-prepend",
         tag: "meta",
      },
   ],
};

// Vitest shares this file but must not build or launch Electron.
const electronPlugins = process.env.VITEST
   ? []
   : [electron({ main: { entry: "electron/main.ts" }, preload: { input: "electron/preload.ts" } })];

export default defineConfig({
   // Electron ships one known Chromium, so nothing needs to be transpiled for older browsers.
   build: { target: "esnext" },
   plugins: [react(), tailwindcss(), contentSecurityPolicy, electronPlugins],
   resolve: { alias: { "@": path.resolve(import.meta.dirname, "src") } },
   test: {
      environment: "happy-dom",
      include: ["{electron,scripts,shared,src}/**/*.test.{ts,tsx}"],
      restoreMocks: true,
      setupFiles: "src/test/setup.ts",
   },
});
