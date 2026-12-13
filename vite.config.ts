import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function inlineCssPlugin(): Plugin {
  return {
    name: 'inline-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const cssToDelete = new Set<string>();
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'asset' || !chunk.fileName.endsWith('.html')) continue;
        let html = typeof chunk.source === 'string' ? chunk.source : chunk.source.toString();
        html = html.replace(
          /<link\s+rel="stylesheet"[^>]*href="(\.\/assets\/[^"]+\.css)"[^>]*>/g,
          (match, href: string) => {
            const assetKey = href.replace(/^\.\//, '');
            const cssAsset = bundle[assetKey];
            if (!cssAsset || cssAsset.type !== 'asset') return match;
            const rawCss =
              typeof cssAsset.source === 'string' ? cssAsset.source : cssAsset.source.toString();
            const rewrittenCss = rawCss.replace(
              /url\((['"]?)\.\/([^)'"]+)\1\)/g,
              'url($1./assets/$2$1)',
            );
            cssToDelete.add(assetKey);
            return `<style>${rewrittenCss}</style>`;
          },
        );
        chunk.source = html;
      }
      for (const key of cssToDelete) {
        delete bundle[key];
      }
    },
  };
}

export default defineConfig({
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        howToUse: resolve(import.meta.dirname, 'how-to-use.html'),
      },
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  plugins: [
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null,
      includeAssets: [
        'icons/icon.svg',
        'icons/apple-touch-icon.png',
        'icons/icon-192.png',
        'icons/icon-512.png',
        'icons/icon-maskable-512.png',
      ],
      manifest: {
        name: 'PocketPal Virtual Pet',
        short_name: 'PocketPal',
        description:
          'PocketPal is a retro 1990s-inspired virtual pet PWA that runs 100% offline on your device with no server required.',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F9FAF7',
        theme_color: '#A8D5C2',
        start_url: './',
        scope: './',
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
          {
            src: 'icons/icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'icons/icon.svg',
            sizes: 'any',
            type: 'image/svg+xml',
          },
        ],
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        globIgnores: [
          '**/.htaccess',
          '**/.well-known/**',
          '**/robots.txt',
          '**/sitemap.xml',
          '**/llms.txt',
        ],
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
    inlineCssPlugin(),
  ],
});
