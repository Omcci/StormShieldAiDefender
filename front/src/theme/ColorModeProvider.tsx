import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  applyColorMode,
  readSavedColorMode,
  readSystemColorMode,
  saveColorMode,
  subscribeToSavedColorMode,
  subscribeToSystemColorMode,
} from "./colorMode";
import {
  ColorModeContext,
  type ColorModeContextValue,
} from "./ColorModeContext";
import type { ColorMode } from "./tokens";

/**
 * Day or night mode: the user's choice if they made one, or else the system
 * setting, followed live. The choice is shared with the browser's other tabs.
 */
export function ColorModeProvider({ children }: { children: ReactNode }) {
  const [saved, setSaved] = useState(readSavedColorMode);
  const [system, setSystem] = useState(readSystemColorMode);
  const mode = saved ?? system;

  useEffect(() => subscribeToSystemColorMode(setSystem), []);
  useEffect(() => subscribeToSavedColorMode(setSaved), []);

  // Before the browser paints, so the page and AntD switch together.
  useLayoutEffect(() => applyColorMode(mode), [mode]);

  const setMode = useCallback((next: ColorMode) => {
    saveColorMode(next);
    setSaved(next);
  }, []);

  const value = useMemo<ColorModeContextValue>(
    () => ({ mode, setMode }),
    [mode, setMode],
  );

  return <ColorModeContext value={value}>{children}</ColorModeContext>;
}
