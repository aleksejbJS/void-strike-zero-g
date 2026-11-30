/// <reference types="vitest" />
import { configDefaults, defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
    css: true,
    // server/ has its own dependencies and config (npm run test:server);
    // .claude/ holds other worktrees whose tests would run twice; e2e/ is the Playwright smoke test
    exclude: [...configDefaults.exclude, 'server/**', '.claude/**', 'e2e/**'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'src/test/',
        '**/*.d.ts',
        'dist/',
        'server/',
        'public/',
      ],
    },
  },
});
