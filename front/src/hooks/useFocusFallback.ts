import { useCallback, useRef } from "react";

/** How long to wait for the focused control to disappear. */
const WATCH_MS = 10_000;

/**
 * Keeps keyboard focus on the page when an action removes the control that
 * had it: the bulk actions bar closes once its alerts are handled, and a row
 * leaves the list when its new status no longer matches the filters. The
 * browser would otherwise send focus back to <body>, and keyboard users would
 * start over from the top of the page.
 *
 * Put `fallbackRef` on a container with `tabIndex={-1}`, and call
 * `watchFocus()` when an action starts.
 */
export function useFocusFallback<T extends HTMLElement>() {
  const fallbackRef = useRef<T>(null);

  const watchFocus = useCallback(() => {
    const focused = document.activeElement;
    if (!(focused instanceof HTMLElement) || focused === document.body) return;
    const observer = new MutationObserver(() => {
      if (focused.isConnected) return;
      stop();
      const current = document.activeElement;
      if (!current || current === document.body) {
        fallbackRef.current?.focus({ preventScroll: true });
      }
    });
    const timer = window.setTimeout(() => observer.disconnect(), WATCH_MS);
    const stop = () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
    observer.observe(document.body, { childList: true, subtree: true });
  }, []);

  return { fallbackRef, watchFocus };
}
