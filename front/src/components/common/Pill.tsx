import { Tag, type TagProps } from "antd";
import { cx } from "@/utils/cx";

interface PillProps extends TagProps {
  /** Adds a dot in the label's color before it. */
  dot?: boolean;
  /** Monospace label, as for log levels. */
  mono?: boolean;
}

/** AntD Tag shaped as a status pill (severity, alert status, log level…). */
export function Pill({ dot, mono, className, ...props }: PillProps) {
  return (
    <Tag
      {...props}
      className={cx(
        "m-0 inline-flex items-center gap-1.5 font-medium whitespace-nowrap",
        dot &&
          "before:inline-block before:size-1.5 before:rounded-full before:bg-current",
        mono && "font-mono text-11 tracking-[0.02em]",
        className,
      )}
    />
  );
}
