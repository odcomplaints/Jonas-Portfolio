import { defineConfig } from 'vite';

// Vorschaubilder beim Teilen brauchen die volle Adresse. Vercel liefert sie beim Bauen, mit eigener Domain automatisch die neue.
const host = process.env.VERCEL_PROJECT_PRODUCTION_URL, SITE = host ? `https://${host}` : '.';

export default defineConfig({
  base: './',
  plugins: [{ name: 'site', transformIndexHtml: (html) => html.replaceAll('%SITE%', SITE) }],
  build: { target: 'es2022', chunkSizeWarningLimit: 900, rollupOptions: { input: ['index.html', 'arcade.html'], output: { manualChunks: { three: ['three'] } } } },
});
