import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import type { AlertSort, AlertStatus, Severity } from "@/api/types";
import { paths } from "@/app/paths";
import { isAlertStatus, OPEN_STATUSES } from "@/domain/alerts";
import { isSeverity } from "@/domain/severity";

/** Alert filters, stored in the URL so views can be shared and bookmarked. */
export interface AlertFilters {
  severity?: Severity;
  /**
   * An empty list means every status. When the URL has no status, only open
   * alerts are shown.
   */
  statuses: AlertStatus[];
  sourceId?: string;
  type?: string;
  /** Analyst id, "me" or "unassigned". */
  assignee?: string;
  sort: AlertSort;
  page: number;
}

const SORTS: readonly AlertSort[] = [
  "-timestamp",
  "timestamp",
  "-severity",
  "severity",
];
const DEFAULT_SORT: AlertSort = "-timestamp";

function isDefaultStatuses(statuses: AlertStatus[]) {
  return (
    statuses.length === OPEN_STATUSES.length &&
    OPEN_STATUSES.every((status) => statuses.includes(status))
  );
}

export function parseAlertFilters(params: URLSearchParams): AlertFilters {
  const severity = params.get("severity");
  const sort = params.get("sort") as AlertSort | null;
  return {
    severity: isSeverity(severity) ? severity : undefined,
    statuses: params.has("status")
      ? params.getAll("status").filter(isAlertStatus)
      : [...OPEN_STATUSES],
    sourceId: params.get("source") || undefined,
    type: params.get("type") || undefined,
    assignee: params.get("assignee") || undefined,
    sort: sort && SORTS.includes(sort) ? sort : DEFAULT_SORT,
    page: Math.max(1, Number.parseInt(params.get("page") ?? "", 10) || 1),
  };
}

export function serializeAlertFilters(filters: AlertFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.severity) params.set("severity", filters.severity);
  if (!isDefaultStatuses(filters.statuses)) {
    // An empty "status" parameter stands for every status.
    if (filters.statuses.length === 0) params.set("status", "");
    for (const status of filters.statuses) params.append("status", status);
  }
  if (filters.sourceId) params.set("source", filters.sourceId);
  if (filters.type) params.set("type", filters.type);
  if (filters.assignee) params.set("assignee", filters.assignee);
  if (filters.sort !== DEFAULT_SORT) params.set("sort", filters.sort);
  if (filters.page > 1) params.set("page", String(filters.page));
  return params;
}

/**
 * Builds a link to the alerts screen with these filters, the others keeping
 * their defaults. Together with the hook below, it is the only code that knows
 * the URL format.
 */
export function alertsUrl(patch: Partial<AlertFilters> = {}): string {
  const params = serializeAlertFilters({
    ...parseAlertFilters(new URLSearchParams()),
    ...patch,
  });
  const search = params.toString();
  return search ? `${paths.alerts}?${search}` : paths.alerts;
}

export function useAlertFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseAlertFilters(params), [params]);

  /**
   * Any change other than the page number goes back to page 1. `replace`
   * updates the URL without adding a history entry.
   */
  const update = useCallback(
    (patch: Partial<AlertFilters>, { replace = false } = {}) =>
      setParams(
        (current) =>
          serializeAlertFilters({
            ...parseAlertFilters(current),
            page: 1,
            ...patch,
          }),
        { replace },
      ),
    [setParams],
  );

  const reset = useCallback(
    () => setParams(new URLSearchParams()),
    [setParams],
  );

  return { filters, update, reset };
}
