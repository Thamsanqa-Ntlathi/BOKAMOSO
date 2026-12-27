import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'

// https://vite.dev/config/
export default defineConfig({
  base: './',
  plugins: [inspectAttr(), react()],
  optimizeDeps: {
    // Do not crawl the archived nested project's index.html.
    entries: ['index.html'],
  },
  build: {
    // The lazy national TVET source catalogue is 69 kB gzip; raise the advisory limit, not startup size.
    chunkSizeWarningLimit: 1600,
  },
  server: {
    port: 3000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
