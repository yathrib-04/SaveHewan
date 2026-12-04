/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// Camouflage: every name the phone shows is "Weather". No push, no notifications.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'script-defer',
      includeAssets: ['icons/icon.svg', 'robots.txt'],
      manifest: {
        name: 'Weather',
        short_name: 'Weather',
        description: 'Local forecast',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        background_color: '#E9EFF5',
        theme_color: '#E9EFF5',
        icons: [
          { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/*cyrillic*', '**/*greek*', '**/*vietnamese*', '**/*latin-ext*', '**/Centre-*', '**/UssdDemo-*', '**/HowItProtects-*'],
        navigateFallbackDenylist: [/^\/functions\//],
        runtimeCaching: [],
      },
    }),
  ],
  test: { environment: 'node' },
});
