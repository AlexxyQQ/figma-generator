/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths, so the built app works from any folder, such as /figma-generator/ on GitHub Pages.
  base: './',
  plugins: [react()],
  build: { license: { fileName: 'licenses.md' } },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: { modules: { classNameStrategy: 'non-scoped' } },
  },
});
