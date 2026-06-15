import { defineConfig } from "vite";
import path from "node:path";

import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import electron from "vite-plugin-electron/simple";

export default defineConfig({
  // Ensure esbuild target supports top-level await (ES2022+)
 
  plugins: [
    react(),

    tailwindcss(),

    electron({
      main: {
        entry: "electron/main.ts",
        vite: {
          build: {
            target: 'es2022',
          },
          esbuild: { target: 'es2022' },
        },
      },

      preload: {
        input: path.join(__dirname, "electron/preload.ts"),
        vite: {
          build: {
            target: 'es2022',
          },
          esbuild: { target: 'es2022' },
        },
      },

      renderer: {},
    }),

  ],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      'global': path.resolve(__dirname, "./global"),
      "react-dom/server.edge": "react-dom/server",
    },
  },
 esbuild: {
    target: 'es2022',
  },
  optimizeDeps: {
    esbuildOptions: {
      target: 'es2022',
    },
  },
  build: {
    target: 'es2022',
    chunkSizeWarningLimit: 1000,

    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": [
            "react",
            "react-dom",
            "react-router-dom",
          ],

          "radix-vendor": [
            "@radix-ui/react-slot",
            "@radix-ui/react-label",
            "@radix-ui/react-hover-card",
          ],

          "motion-vendor": [
            "motion",
            "framer-motion",
          ],

          "ui-vendor": [
            "class-variance-authority",
            "clsx",
            "tailwind-merge",
          ],

          "dnd-vendor": [
            "@dnd-kit/core",
            "@dnd-kit/utilities",
          ],
        },
      },
    },
  },
});