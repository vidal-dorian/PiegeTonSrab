/// <reference types="vitest/config" />
import { configDefaults, defineConfig } from "vitest/config";

/** Tests with a wall-clock budget: run alone, after the others (see the "perf" project). */
const PERF_TESTS = "**/*.perf.test.ts";

export default defineConfig({
  server: { port: 5173, strictPort: true },
  test: {
    // The co-op physics tests play thousands of ticks: over vitest's 5 s default on the CI runner and
    // on a loaded machine. The limit only has to catch a test that hangs.
    testTimeout: 60_000,
    projects: [
      { extends: true, test: { name: "unit", exclude: [...configDefaults.exclude, PERF_TESTS] } },
      // A timing measured while the other workers run heavy tests measures the runner's load (the
      // predictor's replay doubled on GitHub Actions): these files start once every "unit" file has
      // finished (a higher groupOrder runs after), one at a time.
      {
        extends: true,
        test: { name: "perf", include: [PERF_TESTS], fileParallelism: false, sequence: { groupOrder: 1 } },
      },
    ],
  },
});
