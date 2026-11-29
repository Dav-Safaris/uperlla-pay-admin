import path from "node:path";

import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "./src") },
  },
  // 5182, so it runs beside the other Uperlla dashboards. Add it to the gateway ADMIN_CORS_ORIGINS.
  server: { port: 5182, strictPort: true },
});
