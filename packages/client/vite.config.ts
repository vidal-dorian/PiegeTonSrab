/// <reference types="vitest/config" />
import { defineConfig } from "vite";

export default defineConfig({
  server: { port: 5173, strictPort: true },
  // The co-op physics tests play thousands of ticks: over vitest's 5 s default on the CI runner and
  // on a loaded machine. The limit only has to catch a test that hangs.
  test: { testTimeout: 60_000 },
});
