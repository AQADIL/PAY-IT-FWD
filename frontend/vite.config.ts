import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, resolve(process.cwd(), ".."), "");
  const target = environment.API_INTERNAL_URL;
  return {
    plugins: [react()],
    envDir: "..",
    build: { assetsInlineLimit: 0 },
    server: {
      port: environment.FRONTEND_PORT
        ? Number(environment.FRONTEND_PORT)
        : undefined,
      strictPort: true,
      proxy: target ? { "/api": { target, changeOrigin: false } } : undefined,
    },
  };
});
