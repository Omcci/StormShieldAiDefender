import { useMemo } from "react";

interface SparklineProps {
  data: number[];
  color: string;
  height?: number;
}

/** Width of the drawing; the SVG stretches it to the width of its box. */
const VIEW_WIDTH = 100;
/** Room above and below the line, so the stroke is never clipped. */
const PADDING = 2;

/**
 * Polyline points from min (bottom) to max (top). A flat or single-value
 * series is drawn as a horizontal line through the middle.
 */
function sparklinePoints(data: number[], height: number) {
  if (data.length === 0) return "";
  const min = Math.min(...data);
  const range = Math.max(...data) - min;
  const y = (value: number) =>
    range === 0
      ? height / 2
      : PADDING + (1 - (value - min) / range) * (height - 2 * PADDING);
  const values = data.length === 1 ? [data[0]!, data[0]!] : data;
  const step = VIEW_WIDTH / (values.length - 1);
  return values
    .map(
      (value, index) => `${+(index * step).toFixed(2)},${+y(value).toFixed(2)}`,
    )
    .join(" ");
}

/**
 * Small trend line. It is decorative (aria-hidden): the value it illustrates is
 * always printed next to it. Plain SVG rather than Recharts: a dozen of them
 * show at once on the Sources page, and they need no axis, tooltip or resize
 * observer.
 */
export function Sparkline({ data, color, height = 32 }: SparklineProps) {
  const points = useMemo(() => sparklinePoints(data, height), [data, height]);

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className="block w-full overflow-visible"
      height={height}
      viewBox={`0 0 ${VIEW_WIDTH} ${height}`}
      // Stretches horizontally to fill the card; the stroke keeps its width.
      preserveAspectRatio="none"
    >
      {points && (
        <polyline
          points={points}
          fill="none"
          stroke={color}
          strokeWidth={1.5}
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
        />
      )}
    </svg>
  );
}
