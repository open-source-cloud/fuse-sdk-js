import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const source = fileURLToPath(new URL('packages/fuse/src/index.ts', import.meta.url));

export default defineConfig({
  test: {
    projects: [
      {
        // The NestJS package is tested with the source of the core, so no build is needed.
        resolve: { alias: [{ find: /^@open-source-cloud\/fuse$/, replacement: source }] },
        test: { name: 'unit', include: ['packages/*/test/**/*.test.ts'] },
      },
      // With the built packages and a real engine at FUSE_URL.
      { test: { name: 'e2e', include: ['e2e/**/*.test.ts'], testTimeout: 60_000, hookTimeout: 60_000 } },
    ],
  },
});
