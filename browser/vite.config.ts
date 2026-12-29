import { defineConfig } from 'vite';

export default defineConfig({ server: { port: Number(process.env.DIORAMA_PORT ?? 5181), strictPort: true, hmr: false }, cacheDir: '../node_modules/.vite-browser' });
