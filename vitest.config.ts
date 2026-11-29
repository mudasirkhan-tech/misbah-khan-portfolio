import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Lets tests import project files with the same "@/..." paths the app uses.
export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
  test: { include: ["tests/**/*.test.ts"] },
});
