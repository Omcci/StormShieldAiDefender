import type { Severity } from "@/api/types";
import { getSeverityMeta } from "@/domain/severity";
import { Pill } from "./Pill";

export function SeverityTag({ severity }: { severity: Severity }) {
  const meta = getSeverityMeta(severity);
  return (
    <Pill color={meta.tagColor} dot>
      {meta.label}
    </Pill>
  );
}
