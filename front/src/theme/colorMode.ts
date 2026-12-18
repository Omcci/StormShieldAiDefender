import { palettes, type ColorMode } from "./tokens";

/**
 * Where the color mode the user picked is kept. Until they pick one, the app
 * follows the system setting. index.html reads the same key before the first
 * paint: keep both in sync.
 */
const KEY = "stormai.color-mode";
const SYSTEM_LIGHT_QUERY = "(prefers-color-scheme: light)";

const isColorMode = (value: unknown): value is ColorMode =>
  value === "dark" || value === "light";

/** The mode the user picked, or null if they never did (or storage is off). */
export function readSavedColorMode(): ColorMode | null {
  try {
    const saved = localStorage.getItem(KEY);
    return isColorMode(saved) ? saved : null;
  } catch {
    return null; // privacy settings can block web storage
  }
}

export function saveColorMode(mode: ColorMode): void {
  try {
    localStorage.setItem(KEY, mode);
  } catch {
    // The choice then only lasts until the page is reloaded.
  }
}

export function readSystemColorMode(): ColorMode {
  return window.matchMedia(SYSTEM_LIGHT_QUERY).matches ? "light" : "dark";
}

/** Calls `onChange` when the system switches between light and dark. */
export function subscribeToSystemColorMode(
  onChange: (mode: ColorMode) => void,
): () => void {
  const query = window.matchMedia(SYSTEM_LIGHT_QUERY);
  const listener = (event: MediaQueryListEvent) =>
    onChange(event.matches ? "light" : "dark");
  query.addEventListener("change", listener);
  return () => query.removeEventListener("change", listener);
}

/** Calls `onChange` when the mode is picked in another tab. */
export function subscribeToSavedColorMode(
  onChange: (mode: ColorMode | null) => void,
): () => void {
  const listener = (event: StorageEvent) => {
    if (event.key === KEY || event.key === null)
      onChange(isColorMode(event.newValue) ? event.newValue : null);
  };
  window.addEventListener("storage", listener);
  return () => window.removeEventListener("storage", listener);
}

/**
 * Switches the page's colors: index.css swaps every color variable on
 * `data-theme`, and the browser's own UI follows the theme-color meta tag.
 */
export function applyColorMode(mode: ColorMode): void {
  document.documentElement.dataset.theme = mode;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", palettes[mode].colors.bg);
}
