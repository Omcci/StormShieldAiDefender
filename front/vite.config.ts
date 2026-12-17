/// <reference types="vitest/config" />
import { rm } from "node:fs/promises";
import { resolve } from "node:path";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/**
 * The MSW worker (public/mockServiceWorker.js) only serves the mock API in
 * development, so it is left out of production builds.
 */
function dropMockServiceWorker(): Plugin {
  let outDir = "";
  return {
    name: "stormai:drop-mock-service-worker",
    apply: "build",
    configResolved(config) {
      outDir = resolve(config.root, config.build.outDir);
    },
    async closeBundle() {
      await rm(resolve(outDir, "mockServiceWorker.js"), { force: true });
    },
  };
}

// Vite configuration — https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // Load every variable, not only VITE_* ones: API_PROXY_TARGET is read by the
  // dev server and must never end up in the browser bundle.
  const env = loadEnv(mode, process.cwd(), "");
  const proxyTarget = env.API_PROXY_TARGET;
  const watchPolling = env.WATCH_POLLING === "true";

  return {
    // react: compiles JSX/TSX and enables Fast Refresh (hot reload) in
    // development. tailwindcss: generates the utility classes the sources use.
    plugins: [react(), tailwindcss(), dropMockServiceWorker()],

    resolve: {
      // `@/…` resolves to `src/…`, matching `paths` in tsconfig.app.json.
      alias: { "@": "/src" },
    },

    server: {
      port: 5173,
      // In Docker, edits made on the host send no change events into the
      // container: WATCH_POLLING=true (set in docker-compose.yml) makes Vite
      // check the files every 300 ms instead, so hot reload keeps working.
      watch: watchPolling ? { usePolling: true, interval: 300 } : undefined,
      // In development, /api is forwarded to the backend so the browser stays
      // on the same origin: no CORS setup, and the session cookie just works.
      // Set API_PROXY_TARGET and VITE_API_MOCKING=false to use the real backend
      // (see .env.example).
      proxy: proxyTarget
        ? { "/api": { target: proxyTarget, changeOrigin: true } }
        : undefined,
    },

    build: {
      rollupOptions: {
        output: {
          // Heavy libraries that rarely change get their own chunks, which
          // browsers can cache for a long time. Pages are already split per
          // route (React.lazy in routes.tsx).
          manualChunks: {
            react: ["react", "react-dom", "react-router"],
            antd: ["antd", "@ant-design/icons"],
            charts: ["recharts"],
            query: ["@tanstack/react-query"],
          },
        },
      },
    },

    // Vitest is configured here so tests and the build share the same settings
    // (aliases, plugins).
    test: {
      globals: true, // describe, it and expect without imports
      environment: "jsdom", // browser-like DOM for component tests
      setupFiles: "./src/test/setup.ts", // runs before each test file
      testTimeout: 30_000, // AntD pages mount slowly in jsdom, more so on CI
      // Vitest skips stylesheets by default, which empties even "?raw" imports.
      // The theme file is kept because a test checks its colors against tokens.ts.
      css: { include: [/\/src\/index\.css/] },
    },
  };
});
