import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { synAliases } from '../../vite.shared';

// Administration (Settings). `--mode single` inlines everything into one HTML file (used for the review artifact).
export default defineConfig(({ mode }) => ({
  base: './',
  plugins: [react(), ...(mode === 'single' ? [viteSingleFile()] : [])],
  resolve: { alias: synAliases, dedupe: ['react', 'react-dom'] },
  build: { outDir: mode === 'single' ? 'dist-single' : 'dist' },
}));
