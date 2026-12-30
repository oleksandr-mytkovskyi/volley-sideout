import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/web-public',
  test: {
    watch: false,
    name: 'web-public',
    environment: 'node',
    include: ['src/**/*.spec.{ts,tsx}'],
  },
});
