// Runs before every test file (`test.setupFiles` in vite.config.ts).
// Adds jest-dom matchers such as toBeInTheDocument() and toHaveTextContent().
import "@testing-library/jest-dom/vitest";
import { cleanup, configure } from "@testing-library/react";
import { resetDb } from "@/mocks/db";
import { server } from "@/mocks/server";

// AntD and TanStack Query pages render asynchronously, and jsdom is slow.
configure({ asyncUtilTimeout: 5000 });

// --- Browser APIs jsdom does not implement (used by AntD and Recharts) -----

// Answers media queries as a 1280 px wide desktop screen would.
const VIEWPORT_WIDTH = 1280;
function matchesQuery(query: string) {
  const min = /min-width:\s*(\d+)px/.exec(query);
  const max = /max-width:\s*(\d+(?:\.\d+)?)px/.exec(query);
  return (
    (!min || VIEWPORT_WIDTH >= Number(min[1])) &&
    (!max || VIEWPORT_WIDTH <= Number(max[1]))
  );
}

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string): MediaQueryList => ({
    matches: matchesQuery(query),
    media: query,
    onchange: null,
    addListener: () => undefined,
    removeListener: () => undefined,
    addEventListener: () => undefined,
    removeEventListener: () => undefined,
    dispatchEvent: () => false,
  }),
});

class ResizeObserverStub implements ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
window.ResizeObserver = ResizeObserverStub;

// jsdom throws "Not implemented" for pseudo-elements (AntD measures scrollbars).
const getComputedStyle = window.getComputedStyle.bind(window);
window.getComputedStyle = (element: Element) => getComputedStyle(element);

window.scrollTo = () => undefined;
Element.prototype.scrollIntoView = () => undefined;

// Node's BroadcastChannel reaches every worker thread of the process, so a
// sign-out announced in one test file could sign out the pages of another.
// This one only links the channels of the current file, like the tabs of one
// browser.
class FileBroadcastChannel extends EventTarget implements BroadcastChannel {
  private static open = new Set<FileBroadcastChannel>();
  onmessage: BroadcastChannel["onmessage"] = null;
  onmessageerror: BroadcastChannel["onmessageerror"] = null;

  constructor(readonly name: string) {
    super();
    FileBroadcastChannel.open.add(this);
  }

  postMessage(message: unknown) {
    for (const other of FileBroadcastChannel.open) {
      if (other === this || other.name !== this.name) continue;
      // Delivered asynchronously, as by the browser.
      setTimeout(() => {
        const event = new MessageEvent("message", {
          data: structuredClone(message),
        });
        other.onmessage?.call(other, event);
        other.dispatchEvent(event);
      });
    }
  }

  close() {
    FileBroadcastChannel.open.delete(this);
  }
}
globalThis.BroadcastChannel = FileBroadcastChannel;

// --- Mock API (same handlers as the dev server) -----------------------------

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));

afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetDb();
  localStorage.clear();
  sessionStorage.clear();
});

afterAll(() => server.close());
