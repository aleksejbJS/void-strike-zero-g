import { defineConfig } from 'vitest/config';

// Server tests run in Node and resolve socket.io / express from server/node_modules.
// They also import the shared simulation from ../src, whose dependencies come from the root install.
export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
