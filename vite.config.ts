import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingle = process.env.SINGLEFILE === 'true';

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    ...(isSingle ? [viteSingleFile()] : []),
  ],
  build: {
    target: 'es2020',
    assetsInlineLimit: isSingle ? 100000000 : 4096,
    cssCodeSplit: !isSingle,
  },
});
