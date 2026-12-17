import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  MinusOutlined,
} from "@ant-design/icons";
import { colors } from "@/theme/tokens";
import { formatDelta } from "@/utils/format";

interface DeltaProps {
  /** Change in percent (12.4 is shown as +12,4 %). */
  value: number;
  /** Whether a rise is good news (events) or bad news (anomalies). */
  increaseIs?: "good" | "bad";
  suffix?: string;
}

/** Signed change with an arrow, so it never relies on color alone. */
export function Delta({ value, increaseIs = "good", suffix }: DeltaProps) {
  // Rounded like formatDelta (one decimal): a change shown as "0 %" is flat,
  // neither good nor bad.
  const flat = Math.round(value * 10) === 0;
  const up = value > 0;
  const good = up === (increaseIs === "good");
  // Text colors of the current mode: the status palette itself is too light
  // for text on a white card, and its neutral gray too dark on a night card.
  const color = flat
    ? colors.textMuted
    : good
      ? colors.success
      : colors.seriousText;
  return (
    <span className="inline-flex items-center gap-1.5 text-12">
      <span
        className="inline-flex items-center gap-1 font-semibold"
        style={{ color }}
      >
        {flat ? (
          <MinusOutlined aria-hidden="true" />
        ) : up ? (
          <ArrowUpOutlined aria-hidden="true" />
        ) : (
          <ArrowDownOutlined aria-hidden="true" />
        )}
        {formatDelta(value)}
      </span>
      {suffix && <span className="text-text-muted">{suffix}</span>}
    </span>
  );
}
