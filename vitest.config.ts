import { defineConfig } from 'vitest/config';

// Bodies are built in many tests at the same time: on a busy computer that takes more than the usual five seconds.
export default defineConfig({ test: { testTimeout: 30_000, hookTimeout: 30_000 } });
