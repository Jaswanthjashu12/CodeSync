import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: false,
    sourcemap: false,
    lib: {
      entry: resolve(__dirname, 'src/content/leetcodeBridge.ts'),
      name: 'CodeSyncLeetCodeBridge',
      formats: ['iife'],
      fileName: () => 'content/leetcodeBridge.js',
    },
  },
});
