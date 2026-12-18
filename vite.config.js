import { readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig, normalizePath } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { politicians } from './data/public-dataset.js'
import { nameToSlug } from './src/utils/slug.js'

const privateDirectories = ['data/editorial/', 'tmp/', 'dist/']
  .map(path => normalizePath(fileURLToPath(new URL(path, import.meta.url))))

function protectPublication() {
  return {
    name: 'protect-publication',
    enforce: 'pre',
    load(id) {
      const path = normalizePath(id).toLowerCase()
      if (privateDirectories.some(directory => path.startsWith(directory.toLowerCase()))
        || path.endsWith('/data/builddataset.js')) {
        this.error('Browserul poate încărca doar datele publicate.')
      }
    },
    buildStart() {
      const ogDirectory = new URL('./public/og/', import.meta.url)
      let images
      try {
        images = readdirSync(ogDirectory, { withFileTypes: true })
      } catch (error) {
        if (error.code === 'ENOENT') return
        throw error
      }
      const allowedImages = new Set(politicians.map(person => `${nameToSlug(person.name)}.png`))
      if (images.some(image => !image.isFile() || !allowedImages.has(image.name))) {
        this.error('public/og conține fișiere fără profil public. Actualizați imaginile înainte de build.')
      }
    },
  }
}

export default defineConfig({
  plugins: [protectPublication(), react(), tailwindcss()],
  base: '/',
  server: {
    fs: {
      deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', ...privateDirectories.map(path => `${path}**`)],
    },
    watch: {
      ignored: privateDirectories.map(path => `${path}**`),
    },
  },
  build: {
    chunkSizeWarningLimit: 3200,
    rolldownOptions: {
      checks: {
        pluginTimings: false,
      },
    },
  },
})
