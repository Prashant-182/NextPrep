import react from "@vitejs/plugin-react";
import path from "node:path";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  resolve: {
    // Mirror the "@/*" -> "src/*" alias declared in tsconfig so the bundler resolves it too.
    alias: {
      "@": path.resolve(__dirname, "src"),
    },
  },
  server: {
    host: true,
    // Honor a PORT env var (used by the preview harness) but default to 5173 locally.
    port: Number(process.env.PORT) || 5173,
  },
});
