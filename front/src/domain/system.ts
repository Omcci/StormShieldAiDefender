import type { SystemStatus } from "@/api/types";
import { statusColors } from "@/theme/tokens";
import { lookup } from "@/utils/lookup";

type Ingestion = SystemStatus["ingestion"];

const ingestionMeta: Record<Ingestion, { label: string; color: string }> = {
  active: { label: "Ingestion active", color: statusColors.good },
  degraded: { label: "Ingestion dégradée", color: statusColors.warning },
  down: { label: "Ingestion interrompue", color: statusColors.critical },
};

export function getIngestionMeta(ingestion: string) {
  return lookup(ingestionMeta, ingestion, (state) => ({
    label: `Ingestion : ${state}`,
    color: statusColors.neutral,
  }));
}
