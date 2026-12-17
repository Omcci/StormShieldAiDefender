import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "./client";
import { queryKeys } from "./queryKeys";
import { logListSchema, type LogQuery } from "./types";

function fetchLogs(query: LogQuery, signal?: AbortSignal) {
  return api.get(
    "/logs",
    logListSchema,
    {
      q: query.q || undefined,
      sourceId: query.sourceIds, // one `sourceId` per source, as on /alerts
      level: query.levels,
      period: query.period,
      page: query.page,
      pageSize: query.pageSize,
    },
    signal,
  );
}

/** Export size limit: the backend caps pageSize at this value. */
const LOG_EXPORT_LIMIT = 5000;

/** Fetches up to LOG_EXPORT_LIMIT matching lines, bypassing the cache. */
export function fetchLogsForExport(query: LogQuery) {
  return fetchLogs({ ...query, page: 1, pageSize: LOG_EXPORT_LIMIT });
}

/** @param live Polls every 5 s (the "Flux en direct" switch). */
export function useLogs(query: LogQuery, { live = false } = {}) {
  return useQuery({
    queryKey: queryKeys.logs.list(query),
    queryFn: ({ signal }) => fetchLogs(query, signal),
    placeholderData: keepPreviousData,
    refetchInterval: live ? 5_000 : false,
  });
}
