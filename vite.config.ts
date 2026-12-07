import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  const rawBase = env.VITE_BASE_PATH || '/';
  const base = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

  return {
    base,
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('word-hive/data/')) {
              return 'word-hive-data';
            }
            if (
              id.includes('postmark-usa/data/') ||
              id.includes('tea-time-whodunit/data/') ||
              id.includes('chrono-line/data/') ||
              id.includes('cryptogram-postcards/data/') ||
              id.includes('wavelength/data/') ||
              id.includes('folding-story/data/') ||
              id.includes('cozy-mini-crosswords/data/') ||
              id.includes('telephone-sketchbook/data/') ||
              id.includes('parlor-solitaire/data/')
            ) {
              return 'games-data';
            }
            if (
              id.includes('cozy-sudoku/data/') ||
              id.includes('connections/data/') ||
              id.includes('quilt-grid/data/') ||
              id.includes('country-estate/data/') ||
              id.includes('crossroads-of-history/data/') ||
              id.includes('corner-bookshop/data/') ||
              id.includes('windowsill-botanist/data/') ||
              id.includes('scenic-express/data/') ||
              id.includes('packing-for-the-trip/data/')
            ) {
              return 'games-data-2';
            }
            if (id.includes('node_modules/react')) {
              return 'react-vendor';
            }
            if (id.includes('node_modules/lucide-react')) {
              return 'icons-vendor';
            }
            if (
              id.includes('src/games/cozy-mini-crosswords/') ||
              id.includes('src/games/telephone-sketchbook/') ||
              id.includes('src/games/parlor-solitaire/') ||
              id.includes('src/games/cozy-sudoku/') ||
              id.includes('src/games/connections/')
            ) {
              return 'games-pack-2';
            }
            if (
              id.includes('src/games/pocket-menagerie/') ||
              id.includes('src/games/quilt-grid/') ||
              id.includes('src/games/country-estate/') ||
              id.includes('src/games/crossroads-of-history/') ||
              id.includes('src/games/corner-bookshop/') ||
              id.includes('src/games/windowsill-botanist/') ||
              id.includes('src/games/scenic-express/') ||
              id.includes('src/games/packing-for-the-trip/')
            ) {
              return 'games-pack-3';
            }
            if (id.includes('src/games/seasons-gambit/')) {
              return 'games-pack-4';
            }
            return undefined;
          },
        },
      },
    },
    plugins: [
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        injectRegister: 'auto',
        includeAssets: [
          'favicon.svg',
          'icons/icon-192.png',
          'icons/icon-512.png',
          'icons/icon-maskable-512.png',
          'icons/apple-touch-icon.png',
        ],
        manifest: {
          id: base,
          name: 'Game Shelf',
          short_name: 'Game Shelf',
          description:
            'A cozy, offline-first collection of calm touchscreen word, logic, story, and sanctuary games designed for travel and relaxing play.',
          theme_color: '#F7F3EB',
          background_color: '#F7F3EB',
          display: 'standalone',
          orientation: 'any',
          start_url: base,
          scope: base,
          categories: ['games', 'entertainment', 'puzzle'],
          icons: [
            {
              src: 'icons/icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icons/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any',
            },
            {
              src: 'icons/icon-maskable-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable',
            },
          ],
        },
        workbox: {
          globPatterns: ['**/*.{js,css,html,ico,png,svg,woff,woff2,json}'],
          maximumFileSizeToCacheInBytes: 5 * 1024 * 1024,
          cleanupOutdatedCaches: true,
          clientsClaim: true,
          skipWaiting: true,
          navigateFallback: 'index.html',
        },
        devOptions: {
          enabled: false,
        },
      }),
    ],
  };
});
