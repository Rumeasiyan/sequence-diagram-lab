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
    // A preference, not a requirement. `strictPort: true` was here first, for a predictable URL —
    // which is the wrong trade for a template someone has just cloned: the first thing it did was
    // refuse to start because an unrelated dev server already held the port.
    //
    // Vite's default is to take the next free port and print the real one, so the URL stays
    // knowable without the lab ever failing to open. Knowing *which* lab you are looking at is the
    // page title's job, not the port's.
    port: 5174,
  },
})
