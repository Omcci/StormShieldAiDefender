import type { ReactElement } from "react";
import { ResponsiveContainer } from "recharts";

interface ChartContainerProps {
  height: number;
  children: ReactElement;
}

/**
 * Full-width chart with a fixed height. The initial size applies until the
 * container is measured, and in jsdom, where nothing ever is.
 */
export function ChartContainer({ height, children }: ChartContainerProps) {
  return (
    <ResponsiveContainer
      // Charts with a tooltip are keyboard-focusable (arrow keys): round the
      // focus ring.
      className="[&_.recharts-surface:focus-visible]:rounded-sm"
      width="100%"
      height={height}
      initialDimension={{ width: 640, height }}
    >
      {children}
    </ResponsiveContainer>
  );
}
