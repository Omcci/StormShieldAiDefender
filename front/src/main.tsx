// Application entry point: mounts the React tree into #root (see index.html).
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource-variable/ibm-plex-sans/index.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import App from "./App.tsx";
import { isApiMocked } from "./utils/env";
import "./index.css"; // global styles for the whole app

/**
 * In development, starts the mock API (MSW, src/mocks) so /api answers without
 * a backend. `import.meta.env.DEV` is written inline on purpose: Vite replaces
 * it with a constant at build time, which lets it drop the dynamic import below
 * from the production bundle.
 */
async function enableApiMocking() {
  if (!import.meta.env.DEV || !isApiMocked) return;
  const { startMockApi } = await import("./mocks/browser");
  await startMockApi();
}

async function start() {
  try {
    await enableApiMocking();
  } catch (error) {
    // Still show the app: its requests then fail, and its error screens say
    // so, instead of a blank page.
    console.error("The mock API could not start.", error);
  }
  // The non-null assertion is safe: #root is declared in index.html.
  createRoot(document.getElementById("root")!).render(
    // StrictMode adds development-only checks (effects run twice, legacy APIs
    // are flagged).
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

void start();
