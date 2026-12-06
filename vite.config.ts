import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import browserslistToEsbuild from "browserslist-to-esbuild";

export default defineConfig({
  base: "/aboutme/",
  plugins: [react()],
  build: {
    outDir: "build",
    emptyOutDir: true,
    target: browserslistToEsbuild()
  },
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: "./src/setupTests.ts"
  }
});
