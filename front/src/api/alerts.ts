import {
  keepPreviousData,
  useIsMutating,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { z } from "zod/mini";
import { api, type QueryParams } from "./client";
import { mutationKeys, queryKeys } from "./queryKeys";
import {
  alertListSchema,
  alertSchema,
  type AlertQuery,
  type AlertUpdate,
} from "./types";

function toParams(query: AlertQuery): QueryParams {
  return {
    severity: query.severity,
    status: query.statuses, // missing or empty means every status
    sourceId: query.sourceId,
    type: query.type,
    assigneeId: query.assigneeId,
    sort: query.sort,
    page: query.page,
    pageSize: query.pageSize,
  };
}

function fetchAlerts(query: AlertQuery, signal?: AbortSignal) {
  return api.get("/alerts", alertListSchema, toParams(query), signal);
}

/** Export size limit: the backend caps pageSize at this value. */
export const ALERT_EXPORT_LIMIT = 1000;

/** Fetches up to ALERT_EXPORT_LIMIT matching alerts, bypassing the cache. */
export function fetchAlertsForExport(query: AlertQuery) {
  return fetchAlerts({ ...query, page: 1, pageSize: ALERT_EXPORT_LIMIT });
}

export function useAlerts(query: AlertQuery) {
  return useQuery({
    queryKey: queryKeys.alerts.list(query),
    queryFn: ({ signal }) => fetchAlerts(query, signal),
    // Keep the current page on screen while the next one loads.
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
}

export function useAlertTypes() {
  return useQuery({
    queryKey: queryKeys.alerts.types,
    queryFn: ({ signal }) =>
      api.get("/alerts/types", z.array(z.string()), undefined, signal),
    staleTime: 5 * 60_000,
  });
}

/**
 * Changes the status or assignee of one or more alerts. Await `mutateAsync` to
 * give feedback for each call: callbacks passed to `mutate()` only run for the
 * latest call when several overlap.
 */
export function useUpdateAlerts() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: mutationKeys.updateAlerts,
    mutationFn: (update: AlertUpdate) =>
      api.patch("/alerts", z.object({ items: z.array(alertSchema) }), update),
    onSuccess: () => {
      // The other views refresh in the background, so a slow or failed refresh
      // never delays the confirmation of the action.
      void queryClient.invalidateQueries({ queryKey: queryKeys.overview.all });
      void queryClient.invalidateQueries({ queryKey: queryKeys.system.status });
      // Only the lists: the alert types do not change with a status.
      return queryClient.invalidateQueries({
        queryKey: queryKeys.alerts.lists,
      });
    },
  });
}

/** True while any alert update is in flight. */
export function useIsUpdatingAlerts() {
  return useIsMutating({ mutationKey: mutationKeys.updateAlerts }) > 0;
}
