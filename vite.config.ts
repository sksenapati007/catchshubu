import { defineConfig, type Plugin } from "vite";
import fs from "fs";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// GitHub Pages has no SPA fallback: give /tour its own copy of the page.
const tourPage = (): Plugin => ({
  name: "tour-page",
  apply: "build",
  writeBundle({ dir = "dist" }) {
    fs.mkdirSync(path.join(dir, "tour"), { recursive: true });
    fs.copyFileSync(path.join(dir, "index.html"), path.join(dir, "tour", "index.html"));
  },
});

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    tourPage(),
  ],
  base: "/",
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
