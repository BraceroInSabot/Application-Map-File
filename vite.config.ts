import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';

const APP_NAME = 'Ficha de Pulverização';
const THEME_COLOR = '#14532d';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      // A new version waits until the app is closed, so typed data is never reloaded away.
      registerType: 'prompt',
      injectRegister: 'auto',
      includeAssets: ['apple-touch-icon.png'],
      // The PDF chunk (library and fonts) must be cached to work offline.
      workbox: { maximumFileSizeToCacheInBytes: 4 * 1024 * 1024 },
      manifest: {
        name: APP_NAME,
        short_name: 'Fichas',
        description: 'Registro de pulverização em citricultura',
        lang: 'pt-BR',
        display: 'standalone',
        theme_color: THEME_COLOR,
        background_color: '#ffffff',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
  },
});
