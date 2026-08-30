import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolve } from 'node:path'

const FLOWS = resolve(import.meta.dirname, 'flows')

/**
 * Make a new flow appear without restarting the dev server.
 *
 * `import.meta.glob` is resolved when `flows.ts` is transformed and its result is cached, so adding
 * a file that matches the glob changes nothing — the module is already built and the sidebar keeps
 * showing the set that existed when the server started. It is a silent failure: the diagram is on
 * disk, the checker counts it, and the lab does not show it.
 */
function watchFlows(): Plugin {
  return {
    name: 'watch-flows',
    configureServer(server) {
      server.watcher.add(FLOWS)
      const onSetChange = (file: string) => {
        if (!file.startsWith(FLOWS) || !file.endsWith('.md')) return
        for (const [id, mod] of server.moduleGraph.idToModuleMap) {
          if (id.endsWith('/lib/flows.ts')) server.moduleGraph.invalidateModule(mod)
        }
        server.ws.send({ type: 'full-reload' })
      }
      server.watcher.on('add', onSetChange)
      server.watcher.on('unlink', onSetChange)
    },
  }
}

export default defineConfig({
  // Relative asset paths, so a built lab works opened from a folder or served from a subpath. The
  // default '/' only works at a domain root, and the failure is silent — the page renders with no
  // styling rather than erroring.
  base: './',
  plugins: [react(), tailwindcss(), watchFlows()],
  server: {
    // A preference, not a requirement. Vite takes the next free port and prints the real URL, so
    // the lab never refuses to start because something already holds this one.
    port: 5174,
  },
})
