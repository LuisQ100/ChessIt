import { defineConfig } from "vite";

export default defineConfig({
  server: {
    middlewareMode: true,
    hmr: true,
  },
});
