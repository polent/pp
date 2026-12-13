import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

function inlineCssPlugin(): Plugin {
  const styleHashes = new Set<string>();
  return {
    name: 'inline-css',
    apply: 'build',
    enforce: 'post',
    generateBundle(_options, bundle) {
      const cssToDelete = new Set<string>();
      for (const chunk of Object.values(bundle)) {
        if (chunk.type !== 'asset' || !chunk.fileName.endsWith('.html')) continue;
        let html = typeof chunk.source === 'string' ? chunk.source : chunk.source.toString();
        html = html.replace(/<link\b[^>]*>/gi, (tag) => {
          if (!/\brel\s*=\s*["']stylesheet["']/i.test(tag)) return tag;
          const hrefMatch = /\bhref\s*=\s*["'](\.?\/?assets\/[^"']+\.css)["']/i.exec(tag);
          if (!hrefMatch) return tag;
          const assetKey = hrefMatch[1].replace(/^\.\//, '');
          const cssAsset = bundle[assetKey];
          if (!cssAsset || cssAsset.type !== 'asset') return tag;
          const rawCss =
            typeof cssAsset.source === 'string' ? cssAsset.source : cssAsset.source.toString();
          const rewrittenCss = rawCss.replace(
            /url\((['"]?)\.\/([^)'"]+)\1\)/g,
            'url($1./assets/$2$1)',
          );
          const digest = createHash('sha256').update(rewrittenCss, 'utf8').digest('base64');
          styleHashes.add(`sha256-${digest}`);
          cssToDelete.add(assetKey);
          return `<style>${rewrittenCss}</style>`;
        });
        chunk.source = html;
      }
      for (const key of cssToDelete) {
        delete bundle[key];
      }
    },
    closeBundle() {
      const htaccessPath = resolve(import.meta.dirname, 'dist', '.htaccess');
      if (!existsSync(htaccessPath)) return;
      const hashDirective = [...styleHashes].map((h) => `'${h}'`).join(' ');
      const current = readFileSync(htaccessPath, 'utf8');
      const updated = current.replace('__CSP_STYLE_HASH__', hashDirective);
      writeFileSync(htaccessPath, updated, 'utf8');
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
      registerType: 'prompt',
      injectRegister: null,
      includeManifestIcons: false,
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
          '**/og-image.png',
        ],
        navigateFallback: null,
        cleanupOutdatedCaches: true,
        clientsClaim: true,
      },
    }),
    inlineCssPlugin(),
  ],
});
