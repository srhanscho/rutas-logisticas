import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// En desarrollo, las peticiones a /api se mandan al servidor de express
export default defineConfig({
  plugins: [react()],
  server: { port: 5175, proxy: { "/api": "http://localhost:3003" } },
});
