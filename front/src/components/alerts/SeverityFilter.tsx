import type { Severity, SeverityCounts } from "@/api/types";
import { CountSegmented } from "@/components/common/CountSegmented";
import { SEVERITIES, severityMeta } from "@/domain/severity";

interface SeverityFilterProps {
  value: Severity | undefined;
  counts: SeverityCounts | undefined;
  onChange: (severity: Severity | undefined) => void;
}

/** Single-choice severity chips with live counts. */
export function SeverityFilter({
  value,
  counts,
  onChange,
}: SeverityFilterProps) {
  const total =
    counts && SEVERITIES.reduce((sum, severity) => sum + counts[severity], 0);

  return (
    <CountSegmented<Severity | "all">
      value={value ?? "all"}
      onChange={(option) => onChange(option === "all" ? undefined : option)}
      aria-label="Filtrer par sévérité"
      options={[
        { value: "all", label: "Toutes", count: total },
        ...SEVERITIES.map((severity) => ({
          value: severity,
          label: severityMeta[severity].label,
          color: severityMeta[severity].color,
          count: counts?.[severity],
        })),
      ]}
    />
  );
}
