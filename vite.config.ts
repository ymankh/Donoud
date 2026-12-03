import { defineConfig } from "vite";
import { VitePWA, type Display } from "vite-plugin-pwa";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import babel from "@rolldown/plugin-babel";
import manifest from "./public/manifest.json" with { type: "json" };

export default defineConfig({
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] }),
    VitePWA({
      registerType: "autoUpdate",  // Automatically updates the PWA
      manifest: {
        ...manifest,
        display: manifest.display as Display,
      },  // Use the existing manifest.json
      devOptions: {
        enabled: false,  // Keep SW off in dev to avoid HMR/runtime conflicts
      },
      workbox: {
        runtimeCaching: [
          {
            urlPattern: ({ request }) => request.destination === "document",
            handler: "NetworkFirst",
          },
          {
            urlPattern: ({ request }) =>
              ["style", "script", "image"].includes(request.destination),
            handler: "CacheFirst",
            options: {
              cacheName: "assets-cache",
              expiration: {
                maxEntries: 50,
                maxAgeSeconds: 7 * 24 * 60 * 60, // 1 week
              },
            },
          },
        ],
      },
    }),
  ],
  build: {
    rolldownOptions: {
      // prismjs language components (via @lexical/code) rely on the global Prism
      // set by prismjs core; keep module evaluation order strict so core runs first.
      output: { strictExecutionOrder: true },
    },
  },
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});
