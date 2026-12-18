import { use } from "react";
import {
  ColorModeContext,
  type ColorModeContextValue,
} from "./ColorModeContext";

export function useColorMode(): ColorModeContextValue {
  const context = use(ColorModeContext);
  if (!context)
    throw new Error("useColorMode must be used inside <ColorModeProvider>.");
  return context;
}
