import type { Alert, AlertStatus, AlertUpdate } from "@/api/types";
import { lookup } from "@/utils/lookup";

export const ALERT_STATUSES = [
  "new",
  "in_progress",
  "resolved",
  "false_positive",
] as const satisfies readonly AlertStatus[];

/** Statuses that still need an analyst. */
export const OPEN_STATUSES: readonly AlertStatus[] = ["new", "in_progress"];

export const alertStatusMeta: Record<
  AlertStatus,
  { label: string; tagColor: string }
> = {
  new: { label: "Nouvelle", tagColor: "geekblue" },
  in_progress: { label: "En cours", tagColor: "purple" },
  resolved: { label: "Résolue", tagColor: "green" },
  false_positive: { label: "Faux positif", tagColor: "default" },
};

export function getAlertStatusMeta(status: string) {
  return lookup(alertStatusMeta, status, (label) => ({
    label,
    tagColor: "default",
  }));
}

export function isOpenAlert(alert: Pick<Alert, "status">) {
  return OPEN_STATUSES.includes(alert.status);
}

export function isAlertStatus(value: unknown): value is AlertStatus {
  return ALERT_STATUSES.includes(value as AlertStatus);
}

/** Pseudo assignee id behind the "Non assignées" (unassigned) filter. */
export const UNASSIGNED = "unassigned";

/**
 * Pseudo assignee id for the signed-in analyst, resolved by the backend from
 * the session.
 */
export const ME = "me";

/** What an analyst can do to one or many alerts. */
export type AlertAction = "take" | "resolve" | "false_positive" | "reopen";

/** The change each action sends to the backend. */
export const alertActionChanges: Record<
  AlertAction,
  Omit<AlertUpdate, "ids">
> = {
  take: { status: "in_progress", assigneeId: ME },
  resolve: { status: "resolved" },
  false_positive: { status: "false_positive" },
  reopen: { status: "new", assigneeId: null },
};

/**
 * Past participle used in the confirmation message, as in "3 alertes résolues".
 */
export const alertActionDoneLabel: Record<AlertAction, string> = {
  take: "prise(s) en charge",
  resolve: "marquée(s) comme résolue(s)",
  false_positive: "classée(s) en faux positif",
  reopen: "rouverte(s)",
};
