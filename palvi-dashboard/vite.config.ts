import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import fs from 'node:fs'
import path from 'node:path'

function syncMetricsJson() {
  const source = path.resolve(__dirname, '../metrics.json')
  const dest = path.resolve(__dirname, 'public/metrics.json')

  const copy = () => {
    if (!fs.existsSync(source)) return
    fs.mkdirSync(path.dirname(dest), { recursive: true })
    fs.copyFileSync(source, dest)
  }

  return {
    name: 'sync-metrics-json',
    buildStart() {
      copy()
    },
    configureServer(server: any) {
      copy()
      server.watcher.add(source)
      server.watcher.on('change', (file: string) => {
        if (path.resolve(file) !== source) return
        copy()
        server.ws.send({ type: 'full-reload' })
      })
    },
  }
}

export default defineConfig({
  plugins: [syncMetricsJson(), react(), tailwindcss()],
})
