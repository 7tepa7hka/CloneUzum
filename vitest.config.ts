import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: {
    environment: "node",
    include: ["tests/unit/**/*.test.ts"],
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      include: ["src/lib/**/*.ts", "src/constants/**/*.ts"],
      exclude: ["src/lib/queue/worker.ts", "src/lib/prisma.ts", "src/lib/redis.ts", "src/lib/minio.ts", "src/lib/meilisearch.ts"],
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
});
