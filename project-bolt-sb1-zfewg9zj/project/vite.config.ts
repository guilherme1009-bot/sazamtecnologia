import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { cpSync } from 'node:fs';

const copyStatic = () => ({
  name: 'copy-static',
  closeBundle() {
    cpSync('assets/js', 'dist/assets/js', { recursive: true });
    cpSync('locales', 'dist/locales', { recursive: true });
  },
});

export default defineConfig({
  plugins: [copyStatic()],
  build: {
    rollupOptions: {
      input: {
        index: resolve(__dirname, 'index.html'),
        sobre: resolve(__dirname, 'sobre.html'),
        produtos: resolve(__dirname, 'produtos.html'),
        contato: resolve(__dirname, 'contato.html'),
        privacidade: resolve(__dirname, 'privacidade.html'),
        termos: resolve(__dirname, 'termos.html'),
        404: resolve(__dirname, '404.html'),
      },
    },
  },
});
