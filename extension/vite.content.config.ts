import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: false,
    lib: {
      entry: resolve(__dirname, 'src/content/leetcode.ts'),
      name: 'CodeSyncLeetCodeContent',
      formats: ['iife'],
      fileName: () => 'content/leetcode.js',
    },
  },
});
