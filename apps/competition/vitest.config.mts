import { defineConfig } from 'vitest/config';

export default defineConfig({
  root: import.meta.dirname,
  cacheDir: '../../node_modules/.vite/apps/competition',
  test: {
    watch: false,
    name: 'competition',
    environment: 'node',
    include: ['src/**/*.spec.ts'],
  },
});
