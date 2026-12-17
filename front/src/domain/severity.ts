import type { Severity } from "@/api/types";
import { statusColors } from "@/theme/tokens";
import { lookup } from "@/utils/lookup";

/** From most to least severe. */
export const SEVERITIES = [
  "critical",
  "high",
  "medium",
  "low",
] as const satisfies readonly Severity[];

interface SeverityMeta {
  label: string;
  /** AntD preset color for <Tag>. */
  tagColor: string;
  /** Color for charts and dots (status palette). */
  color: string;
}

export const severityMeta: Record<Severity, SeverityMeta> = {
  critical: {
    label: "Critique",
    tagColor: "red",
    color: statusColors.critical,
  },
  high: { label: "Élevée", tagColor: "orange", color: statusColors.serious },
  medium: { label: "Moyenne", tagColor: "gold", color: statusColors.warning },
  low: { label: "Faible", tagColor: "blue", color: statusColors.info },
};

export function isSeverity(value: unknown): value is Severity {
  return SEVERITIES.includes(value as Severity);
}

/**
 * Display settings for a severity read from the API; unknown values get neutral
 * ones.
 */
export function getSeverityMeta(severity: string): SeverityMeta {
  return lookup(severityMeta, severity, (label) => ({
    label,
    tagColor: "default",
    color: statusColors.neutral,
  }));
}
