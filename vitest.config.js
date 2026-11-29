import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";
export default defineConfig({
  resolve: {
    alias: {
      "next/server": fileURLToPath(
        new URL("./backend/node_modules/next/server.js", import.meta.url),
      ),
      "@": fileURLToPath(new URL("./backend/src", import.meta.url)),
    },
  },
  test: {
    include: ["tests/**/*.test.{js,jsx}"],
    environment: "node",
    maxWorkers: 2,
  },
});
