import { Segmented } from "antd";
import { StatusDot } from "./StatusDot";

export interface CountOption<T extends string> {
  value: T;
  label: string;
  /** Color of the dot before the label (leave it out for an "all" option). */
  color?: string;
  /** Undefined while loading, shown as "–". */
  count?: number;
}

interface CountSegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: CountOption<T>[];
  "aria-label": string;
}

/** Single-choice chips above a list, each with its live count. */
export function CountSegmented<T extends string>({
  value,
  onChange,
  options,
  "aria-label": ariaLabel,
}: CountSegmentedProps<T>) {
  return (
    <Segmented<T>
      value={value}
      onChange={onChange}
      aria-label={ariaLabel}
      // Scrolls sideways instead of widening the page on small screens.
      className="max-w-full overflow-x-auto"
      options={options.map((option) => ({
        value: option.value,
        label: (
          <span className="inline-flex items-center gap-1.5 px-0.5 font-medium">
            {option.color && <StatusDot color={option.color} />}
            {option.label}{" "}
            <span className="min-w-5.5 rounded-full bg-text/8 px-1.5 text-center text-11 leading-4.5 font-semibold text-text tabular-nums">
              {option.count ?? "–"}
            </span>
          </span>
        ),
      }))}
    />
  );
}
