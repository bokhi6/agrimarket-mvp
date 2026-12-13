import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base relativa para que el sitio funcione en GitHub Pages (https://usuario.github.io/agrimarket-mvp/)
export default defineConfig({
  plugins: [react()],
  base: "./",
});
