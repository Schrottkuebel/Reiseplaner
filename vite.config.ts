import { copyFileSync } from 'node:fs'
import { resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'

// Muss zum Namen des GitHub-Repositorys passen (Groß-/Kleinschreibung!).
const base = '/reiseplaner/'

/**
 * GitHub Pages kennt nur echte Dateien. Für Unterseiten wie /reise/... liefert
 * es 404.html aus. Ist das eine Kopie der App, zeigt sie die richtige Seite an.
 */
function githubPagesFallback(): Plugin {
  let outDir = 'dist'
  return {
    name: 'github-pages-fallback',
    apply: 'build',
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir)
    },
    closeBundle() {
      copyFileSync(resolve(outDir, 'index.html'), resolve(outDir, '404.html'))
    },
  }
}

export default defineConfig({
  base,
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        id: base,
        name: 'Reiseplaner',
        short_name: 'Reiseplaner',
        description: 'Deine Reisen an einem Ort.',
        lang: 'de',
        start_url: base,
        scope: base,
        display: 'standalone',
        background_color: '#eef3f4',
        theme_color: '#eef3f4',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
        globIgnores: ['404.html'],
        navigateFallback: 'index.html',
      },
    }),
    githubPagesFallback(),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: './src/test-setup.ts',
  },
})
