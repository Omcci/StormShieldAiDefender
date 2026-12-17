import { chartColors, colors } from "@/theme/tokens";

/** Subdued axis and grid styles shared by every Recharts chart. */
export const axisProps = {
  axisLine: false,
  tickLine: false,
  tick: { fill: chartColors.axis, fontSize: 11 },
} as const;

export const gridProps = {
  vertical: false,
  stroke: chartColors.grid,
  strokeDasharray: "3 4",
} as const;

/** A faint wash of the text color: lightens at night, darkens by day. */
export const hoverCursor = {
  fill: `color-mix(in srgb, ${colors.text} 4%, transparent)`,
} as const;
export const lineCursor = {
  stroke: chartColors.axis,
  strokeDasharray: "3 3",
} as const;
