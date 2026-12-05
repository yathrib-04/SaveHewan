/// <reference types="vitest/config" />
import fs from 'node:fs';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

/** `virtual:audio-clips`: the recorded clips in public/audio, as "lang/id". Restart dev after adding a clip. */
function audioClips(): Plugin {
  const id = 'virtual:audio-clips';
  return {
    name: 'audio-clips',
    resolveId: (s) => (s === id ? '\0' + id : undefined),
    load(s) {
      if (s !== '\0' + id) return;
      const list: string[] = [];
      for (const lang of ['am', 'om', 'en']) {
        const dir = `public/audio/${lang}`;
        if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith('.mp3')) list.push(`${lang}/${f.slice(0, -4)}`);
      }
      return `export default ${JSON.stringify(list.sort())};`;
    },
  };
}

// Camouflage: every name the phone shows is "Weather". No push, no notifications.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    audioClips(),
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
        // Offline after one visit: the app shell, her screens (Unlocked chunk), fonts, icons, all text
        // (i18n, Learn, Dig deeper, rights, Instant SOS guide are in the JS), the directory snapshot
        // and any recorded audio clips. Partner/judge pages are left out of her phone on purpose.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json,mp3}'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
        navigateFallback: 'index.html',
        globIgnores: ['**/*cyrillic*', '**/*greek*', '**/*vietnamese*', '**/*latin-ext*', '**/Centre-*', '**/UssdDemo-*', '**/HowItProtects-*', '**/Insights-*'],
        navigateFallbackDenylist: [/^\/functions\//, /^\/rest\//, /^\/auth\//],
        // Never cache API responses: Supabase calls (which can carry personal data) always go to the network.
        runtimeCaching: [],
      },
    }),
  ],
  test: { environment: 'node' },
});
