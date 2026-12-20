import { defineConfig } from "vitest/config";

// Unit tests live next to the code they cover, in __tests__ folders.
// Browser-dependent modules (the store) opt into jsdom per file with
// `// @vitest-environment jsdom`; everything else runs in plain Node.
export default defineConfig({
  test: {
    include: ["app/**/__tests__/**/*.test.ts"],
    environment: "node",
    restoreMocks: true,
  },
});
