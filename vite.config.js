import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Cambia 'inventario-app' por el nombre exacto de tu repositorio en GitHub
export default defineConfig({
  plugins: [react()],
  base: "/inventario-app/",
  server: {
    port: 3000,
    open: true,
  },
});
