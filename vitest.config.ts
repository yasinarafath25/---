import { defineConfig } from "vitest/config";
import os from "node:os";
import path from "node:path";

// Must be set via config (not inside the test file): ES imports are hoisted, so
// assigning process.env in the test file runs AFTER store.ts has already read it,
// which made the suite write test orders into the real data/local-store.json.
const testStorePath = path.join(
  os.tmpdir(),
  `gp-test-store-${process.pid}-${Date.now()}.json`
);

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["tests/**/*.test.ts"],
    env: { LOCAL_STORE_PATH: testStorePath },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "server-only": path.resolve(__dirname, "./tests/mocks/server-only.ts"),
    },
  },
});
