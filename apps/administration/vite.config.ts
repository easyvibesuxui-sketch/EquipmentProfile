import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath } from 'node:url';
import { synAliases } from '../../vite.shared';

// Administration (Settings). `--mode single` inlines everything into one HTML file (used for the review artifact).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  resolve: {
    // The Equipment Profile's own Overview, Edit Mode and widgets, so Settings previews and edits the real page.
    alias: { ...synAliases, '@ep': fileURLToPath(new URL('../equipment-profile/src', import.meta.url)) },
    dedupe: ['react', 'react-dom'],
  },
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
}));
