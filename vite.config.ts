import { defineConfig } from "vite";
import path from "node:path";

import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import electron from "vite-plugin-electron/simple";

export default defineConfig({
  plugins: [
    react(),

    tailwindcss(),

    electron({
      main: {
        entry: "electron/main.ts",
      },

      preload: {
        input: path.join(__dirname, "electron/preload.ts"),
      },

      renderer: {},
    }),

  ],

  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      global: path.resolve(__dirname, "./global"),
      "react-dom/server.edge": "react-dom/server",
    },
  },

  build: {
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