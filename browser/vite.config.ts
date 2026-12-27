import { defineConfig } from 'vite';

export default defineConfig({ server: { port: 5181, strictPort: true, hmr: false }, cacheDir: '../node_modules/.vite-browser' });
