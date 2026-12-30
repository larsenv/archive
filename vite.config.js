import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vuetify from 'vite-plugin-vuetify'
import seo from './seo.js'

export default defineConfig({
  plugins: [vue(), vuetify({ autoImport: true }), seo()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) }
  },
  // GitHub Pages serves this folder
  build: { outDir: 'docs', emptyOutDir: true }
})
