import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/gateway',
  test: {
    watch: false,
    name: 'gateway',
    environment: 'node',
    include: ['src/**/*.spec.ts'],
  },
});
