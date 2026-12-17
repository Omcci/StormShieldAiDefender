import type { Alert, AlertStatus, AlertUpdate } from "@/api/types";
import { plural } from "@/utils/format";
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
 * Confirmation of an action, singular and plural, for `plural()`:
 * "1 alerte rouverte", "3 alertes rouvertes".
 */
export const alertActionDone: Record<AlertAction, readonly [string, string]> = {
  take: ["alerte prise en charge", "alertes prises en charge"],
  resolve: ["alerte marquée comme résolue", "alertes marquées comme résolues"],
  false_positive: [
    "alerte classée en faux positif",
    "alertes classées en faux positifs",
  ],
  reopen: ["alerte rouverte", "alertes rouvertes"],
};

/**
 * Confirmation asked before a bulk action that takes the alerts out of the
 * open list (with one click, many alerts would leave the analyst's view).
 * Undefined when the action needs none.
 */
export function bulkActionConfirmation(
  action: AlertAction,
  count: number,
): { title: string; content: string; okText: string } | undefined {
  const many = count > 1;
  const content = many
    ? "Elles quitteront la liste des alertes ouvertes. Le filtre « Statut » permet de les retrouver et de les rouvrir."
    : "Elle quittera la liste des alertes ouvertes. Le filtre « Statut » permet de la retrouver et de la rouvrir.";
  if (action === "resolve") {
    const done = many ? "résolues" : "résolue";
    return {
      title: `Marquer ${plural(count, "alerte")} comme ${done} ?`,
      content,
      okText: `Marquer comme ${done}`,
    };
  }
  if (action === "false_positive") {
    const done = many ? "faux positifs" : "faux positif";
    return {
      title: `Classer ${plural(count, "alerte")} en ${done} ?`,
      content,
      okText: `Classer en ${done}`,
    };
  }
  return undefined;
}
