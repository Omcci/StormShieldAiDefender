import type { TimeRange } from "@/api/types";
import { lookup } from "@/utils/lookup";

interface TimeRangeMeta {
  /** Label in the range picker. */
  label: string;
  /** Short form for card titles, as in "Événements & anomalies (24 h)". */
  short: string;
  /**
   * Label of the change badges, which compare with the previous period of the
   * same length.
   */
  comparison: string;
}

export const timeRangeMeta: Record<TimeRange, TimeRangeMeta> = {
  "24h": {
    label: "Dernières 24 h",
    short: "24 h",
    comparison: "vs. 24 h précédentes",
  },
  "7d": {
    label: "7 derniers jours",
    short: "7 j",
    comparison: "vs. 7 j précédents",
  },
};

export const TIME_RANGES = Object.keys(timeRangeMeta) as TimeRange[];

/** `range` is echoed by the backend; an unknown value is shown as is. */
export function getTimeRangeMeta(range: string): TimeRangeMeta {
  return lookup(timeRangeMeta, range, (label) => ({
    label,
    short: label,
    comparison: `vs. période précédente`,
  }));
}
