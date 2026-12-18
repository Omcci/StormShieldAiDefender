import { useMemo } from "react";
import { Line, LineChart, YAxis } from "recharts";
import { ChartContainer } from "./ChartContainer";

interface SparklineProps {
  data: number[];
  color: string;
  height?: number;
}

/**
 * Small trend line. It is decorative (aria-hidden): the value it illustrates is
 * always printed next to it.
 */
export function Sparkline({ data, color, height = 32 }: SparklineProps) {
  const points = useMemo(
    () => data.map((value, index) => ({ index, value })),
    [data],
  );

  return (
    <div aria-hidden="true" className="w-full" style={{ height }}>
      <ChartContainer height={height}>
        <LineChart
          // Decorative: no keyboard focus in a tree hidden from screen readers.
          accessibilityLayer={false}
          data={points}
          margin={{ top: 2, right: 0, bottom: 2, left: 0 }}
        >
          <YAxis hide domain={["dataMin", "dataMax"]} />
          <Line
            type="monotone"
            dataKey="value"
            stroke={color}
            strokeWidth={1.5}
            dot={false}
            activeDot={false}
            isAnimationActive={false}
          />
        </LineChart>
      </ChartContainer>
    </div>
  );
}
