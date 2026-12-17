import type { LogLevel } from "@/api/types";
import { getLogLevelMeta } from "@/domain/logs";
import { Pill } from "./Pill";

export function LogLevelTag({ level }: { level: LogLevel }) {
  const meta = getLogLevelMeta(level);
  return (
    <Pill color={meta.tagColor} variant={meta.variant} mono>
      {meta.label}
    </Pill>
  );
}
