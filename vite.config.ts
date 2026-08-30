import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative asset paths, so a built lab works opened from a folder or served from a subpath. The
  // default '/' only works at a domain root, and the failure is silent — the page renders with no
  // styling rather than erroring.
  base: './',
  plugins: [react(), tailwindcss()],
  server: {
    // Pinned so the URL is predictable when other dev servers are running.
    port: 5174,
    strictPort: true,
  },
})
