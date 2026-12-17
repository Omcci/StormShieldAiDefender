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
      // AntD's shared chunk weighs about 650 kB (190 kB gzipped); the default
      // 500 kB warning would fire on every build.
      chunkSizeWarningLimit: 700,
      rollupOptions: {
        output: {
          // The libraries every page needs, and that rarely change, get their
          // own long-cached chunks. A function, not the object form: the
          // object form pulls each package's whole dependency tree into its
          // chunk, which put React's JSX runtime in the query chunk and all
          // of AntD on the login page. AntD and Recharts are left to Rollup,
          // which splits them by the pages that use them (pages are split per
          // route with React.lazy in routes.tsx).
          manualChunks(id) {
            if (
              /[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/.test(
                id,
              )
            ) {
              return "react";
            }
            if (/[\\/]node_modules[\\/]@tanstack[\\/]/.test(id)) {
              return "query";
            }
            return undefined;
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
      // `npm run test:coverage`: which lines, branches and functions the tests
      // run. The table is printed in the terminal; coverage/index.html shows
      // each file line by line; the JSON summary feeds the CI job summary.
      coverage: {
        provider: "v8",
        // Every source file counts, so a file no test touches shows up at 0%.
        include: ["src/**/*.{ts,tsx}"],
        // Tests, test helpers and the mock backend are not app code. main.tsx
        // only mounts the app in the browser, and declaration files hold no
        // code that runs.
        exclude: [
          "src/**/*.test.{ts,tsx}",
          "src/test/**",
          "src/mocks/**",
          "src/main.tsx",
          "src/**/*.d.ts",
        ],
        reporter: ["text", "html", "json-summary"],
        // Fails the run when coverage drops below today's level (a little
        // under it, so a refactor that moves a few lines does not trip it).
        // Raise these numbers as tests are added. The reports are still
        // written when a threshold fails, so the CI summary keeps working.
        thresholds: {
          lines: 90,
          statements: 88,
          functions: 85,
          branches: 84,
        },
      },
    },
  };
});
