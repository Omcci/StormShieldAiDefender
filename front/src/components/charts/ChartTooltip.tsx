import type { ReactNode } from "react";
import type { TooltipContentProps } from "recharts";
import { formatNumber } from "@/utils/format";

type ChartTooltipProps = Partial<
  Pick<TooltipContentProps, "active" | "payload" | "label">
> & {
  labelFormatter?: (label: string | number) => ReactNode;
  valueFormatter?: (value: number) => string;
};

/**
 * Tooltip content shared by every chart, with theme colors and French number
 * formatting.
 */
export function ChartTooltip({
  active,
  payload,
  label,
  labelFormatter,
  valueFormatter = formatNumber,
}: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-37.5 rounded-md border border-border-strong bg-surface-overlay px-3 py-2 text-12 shadow-popover">
      {label !== undefined && label !== "" && (
        <div className="mb-1 text-text-muted">
          {labelFormatter ? labelFormatter(label) : label}
        </div>
      )}
      <ul className="grid gap-1">
        {payload.map((entry) => (
          <li
            key={String(entry.dataKey ?? entry.name)}
            className="flex items-center gap-2"
          >
            <span
              className="size-2 rounded-xs"
              style={{
                background:
                  entry.color ?? (entry.payload as { fill?: string })?.fill,
              }}
              aria-hidden="true"
            />
            <span className="text-text-muted">{entry.name}</span>
            <span className="ml-auto font-semibold text-text tabular-nums">
              {typeof entry.value === "number"
                ? valueFormatter(entry.value)
                : entry.value}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
