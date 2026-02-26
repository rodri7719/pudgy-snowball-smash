import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // game7.html vive en public/ y Vite lo sirve como asset estático en la raíz
  publicDir: "public",
  build: {
    outDir: "dist",
  },
  server: {
    port: 5173,
  },
});
