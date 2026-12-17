// Development only (see main.tsx): answers /api requests in the browser with
// the mock handlers.
import { getResponse } from "msw";
import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

/**
 * Fallback for browsers that refuse service workers (Firefox private windows,
 * some embedded webviews): wrap `window.fetch` in the page instead. The app
 * only talks to the API through fetch (src/api/client.ts), so this is enough.
 */
function patchFetch() {
  const nativeFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const request = new Request(input, init);
    const mocked = await getResponse(handlers, request.clone());
    return mocked ?? nativeFetch(request);
  };
}

export async function startMockApi() {
  try {
    await setupWorker(...handlers).start({
      onUnhandledRequest: "bypass",
      quiet: true,
    });
  } catch (error) {
    console.warn(
      "[mocks] Service worker indisponible, interception de fetch dans la page.",
      error,
    );
    patchFetch();
  }
}
