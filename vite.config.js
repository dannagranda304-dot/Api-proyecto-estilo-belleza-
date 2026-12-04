import { defineConfig } from "vite";

const proxy = {
  "/api": {
    target: process.env.API_URL || "http://127.0.0.1:3000",
    changeOrigin: true
  }
};

export default defineConfig({
  server: { proxy },
  preview: {
    proxy,
    allowedHosts: [".up.railway.app"]
  }
});
