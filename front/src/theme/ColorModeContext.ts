import { createContext } from "react";
import type { ColorMode } from "./tokens";

export interface ColorModeContextValue {
  /** The mode on screen: the user's choice, or else the system setting. */
  mode: ColorMode;
  /** Switches to `mode` and remembers the choice on this browser. */
  setMode: (mode: ColorMode) => void;
}

export const ColorModeContext = createContext<ColorModeContextValue | null>(
  null,
);
