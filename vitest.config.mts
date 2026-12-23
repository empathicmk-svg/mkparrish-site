import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests live next to the code they cover, in __tests__ folders.
// Browser-dependent modules (the stores) opt into jsdom per file with
// `// @vitest-environment jsdom`; everything else runs in plain Node.
export default defineConfig({
  resolve: {
    // Mirror tsconfig's "@/*" path so modules can import the shared kit as @/app/_kit/…
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    include: ["app/**/__tests__/**/*.test.ts"],
    environment: "node",
    restoreMocks: true,
  },
});
