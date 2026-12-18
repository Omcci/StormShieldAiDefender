import type { AlertStatus } from "@/api/types";
import { getAlertStatusMeta } from "@/domain/alerts";
import { Pill } from "./Pill";

export function AlertStatusTag({ status }: { status: AlertStatus }) {
  const meta = getAlertStatusMeta(status);
  return <Pill color={meta.tagColor}>{meta.label}</Pill>;
}
