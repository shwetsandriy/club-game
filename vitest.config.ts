import { defineConfig } from "vitest/config";

export default defineConfig({
  esbuild: { jsx: "automatic" },
  test: {
    include: ["src/**/*.test.{ts,tsx}"],
    coverage: {
      include: [
        "src/engine.ts",
        "src/paths.ts",
        "src/persistence.ts",
        "src/direction.ts",
        "src/assets.ts",
        "src/staging.ts",
        "src/Artwork.tsx",
      ],
    },
  },
});
