import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    // many tests start real git and real processes; CI machines (Windows especially) are slower than a laptop
    testTimeout: 30_000,
    hookTimeout: 30_000,
    include: ["packages/**/*.test.ts"],
    exclude: ["**/node_modules/**", "**/*.integration.test.ts"],
  },
});
