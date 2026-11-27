import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    globals: true,
    include: ["tests/**/*.test.ts"],
    // Throw-away Postgres for tests (see tests/setup/test-db.ts) — never the dev or live DB.
    globalSetup: ["tests/setup/test-db.ts"],
    env: {
      DATABASE_URL: "postgres://postgres:postgres@localhost:54331/pithaghor_test",
    },
    fileParallelism: false,
    testTimeout: 30_000,
    hookTimeout: 120_000,
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "server-only": path.resolve(__dirname, "./tests/mocks/server-only.ts"),
    },
  },
});
