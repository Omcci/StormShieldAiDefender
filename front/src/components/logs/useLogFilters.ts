import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import type { LogLevel, LogPeriod } from "@/api/types";
import { paths } from "@/app/paths";
import {
  DEFAULT_LOG_PAGE_SIZE,
  DEFAULT_LOG_PERIOD,
  isLogLevel,
  isLogPeriod,
  LOG_PAGE_SIZES,
} from "@/domain/logs";

/** Log filters, stored in the URL (the top-bar search links here with ?q=). */
export interface LogFilters {
  q: string;
  /** An empty list means every source. */
  sourceIds: string[];
  /** An empty list means every level. */
  levels: LogLevel[];
  period: LogPeriod;
  page: number;
  pageSize: number;
}

export function parseLogFilters(params: URLSearchParams): LogFilters {
  const period = params.get("period");
  const size = Number(params.get("size"));
  return {
    q: params.get("q") ?? "",
    sourceIds: params.getAll("source").filter(Boolean),
    levels: params.getAll("level").filter(isLogLevel),
    period: isLogPeriod(period) ? period : DEFAULT_LOG_PERIOD,
    page: Math.max(1, Number.parseInt(params.get("page") ?? "", 10) || 1),
    pageSize: (LOG_PAGE_SIZES as readonly number[]).includes(size)
      ? size
      : DEFAULT_LOG_PAGE_SIZE,
  };
}

export function serializeLogFilters(filters: LogFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set("q", filters.q);
  for (const sourceId of filters.sourceIds) params.append("source", sourceId);
  for (const level of filters.levels) params.append("level", level);
  if (filters.period !== DEFAULT_LOG_PERIOD)
    params.set("period", filters.period);
  if (filters.page > 1) params.set("page", String(filters.page));
  if (filters.pageSize !== DEFAULT_LOG_PAGE_SIZE)
    params.set("size", String(filters.pageSize));
  return params;
}

/**
 * Builds a link to the logs screen with these filters, the others keeping their
 * defaults. Together with the hook below, it is the only code that knows the
 * URL format.
 */
export function logsUrl(patch: Partial<LogFilters> = {}): string {
  const params = serializeLogFilters({
    ...parseLogFilters(new URLSearchParams()),
    ...patch,
  });
  const search = params.toString();
  return search ? `${paths.logs}?${search}` : paths.logs;
}

export function useLogFilters() {
  const [params, setParams] = useSearchParams();
  const filters = useMemo(() => parseLogFilters(params), [params]);

  /**
   * Any change other than the page number goes back to page 1. `replace`
   * updates the URL without adding a history entry.
   */
  const update = useCallback(
    (patch: Partial<LogFilters>, { replace = false } = {}) =>
      setParams(
        (current) =>
          serializeLogFilters({
            ...parseLogFilters(current),
            page: 1,
            ...patch,
          }),
        { replace },
      ),
    [setParams],
  );

  /** Clears the side filters but keeps the search text. */
  const reset = useCallback(
    () =>
      setParams((current) => {
        const q = current.get("q");
        return q ? new URLSearchParams({ q }) : new URLSearchParams();
      }),
    [setParams],
  );

  return { filters, update, reset };
}
