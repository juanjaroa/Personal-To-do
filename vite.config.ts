import { readFileSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

const { version } = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8'))

export default defineConfig({
  // Versión visible en Ajustes > Acerca de
  define: { __APP_VERSION__: JSON.stringify(version) },
  plugins: [
    vue(),
    VitePWA({
      // El usuario decide cuándo aplicar una nueva versión (aviso en la interfaz).
      registerType: 'prompt',
      includeAssets: ['favicon.svg', 'apple-touch-icon-180x180.png'],
      manifest: {
        id: '/',
        name: 'Vinnie',
        short_name: 'Vinnie',
        description: 'Gestor personal de tareas y proyectos',
        lang: 'es',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#051c03',
        theme_color: '#063b00',
        // Vinnie aparece en el menú Compartir de Android (con la app instalada) para
        // recibir una copia de los datos, por ejemplo desde WhatsApp.
        share_target: {
          action: '/importar-copia',
          method: 'POST',
          enctype: 'multipart/form-data',
          params: {
            files: [
              {
                name: 'copia',
                accept: ['application/json', 'application/octet-stream', 'text/plain', '.json', '.txt'],
              },
            ],
          },
        },
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          {
            src: 'maskable-icon-512x512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
      workbox: {
        // Precarga del app shell completo: la app abre sin conexión.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        navigateFallback: 'index.html',
        cleanupOutdatedCaches: true,
        // Recibe los archivos compartidos (public/share-target.js)
        importScripts: ['share-target.js'],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    include: ['src/**/*.test.ts'],
    // IndexedDB simulado en Node para probar la capa de datos
    setupFiles: ['fake-indexeddb/auto'],
  },
})
