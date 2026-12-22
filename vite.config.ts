import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { configDefaults } from "vitest/config";

// Must match `build.devUrl` in src-tauri/tauri.conf.json.
const DEV_SERVER_PORT = 1420;

export default defineConfig({
  plugins: [react(), tailwindcss()],
  // Keep Rust compiler errors visible when running through `tauri dev`.
  clearScreen: false,
  server: {
    port: DEV_SERVER_PORT,
    strictPort: true,
    watch: { ignored: ["**/src-tauri/**"] },
  },
  test: {
    environment: "happy-dom",
    setupFiles: ["src/test/setup.ts"],
    // Other branches checked out with `git worktree` have their own tests.
    exclude: [...configDefaults.exclude, ".worktrees/**"],
  },
});
