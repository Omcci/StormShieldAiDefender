import { useCallback, useMemo } from "react";
import { useSearchParams } from "react-router";
import {
  parseAlertFilters,
  serializeAlertFilters,
} from "@/domain/alertFilters";
import { parseLogFilters, serializeLogFilters } from "@/domain/logFilters";
import { paths } from "./paths";

interface UrlFiltersConfig<F extends { page: number }> {
  /** The screen the filters belong to. */
  path: string;
  /** Reads the filters from the URL; invalid values fall back to defaults. */
  parse: (params: URLSearchParams) => F;
  /** Writes the filters, leaving defaults out of the URL. */
  serialize: (filters: F) => URLSearchParams;
  /** What "Réinitialiser" keeps from the current URL (nothing by default). */
  keepOnReset?: (params: URLSearchParams) => URLSearchParams;
}

/**
 * Filters of a list screen stored in the URL, so views can be shared and
 * bookmarked. Returns a link builder for other screens and the hook of the
 * screen itself: together, the only code that knows the URL format.
 */
function createUrlFilters<F extends { page: number }>({
  path,
  parse,
  serialize,
  keepOnReset = () => new URLSearchParams(),
}: UrlFiltersConfig<F>) {
  /** Link to the screen with these filters, the others keeping their defaults. */
  const toUrl = (patch: Partial<F> = {}) => {
    const search = serialize({
      ...parse(new URLSearchParams()),
      ...patch,
    }).toString();
    return search ? `${path}?${search}` : path;
  };

  function useFilters() {
    const [params, setParams] = useSearchParams();
    const filters = useMemo(() => parse(params), [params]);

    /**
     * Any change other than the page number goes back to page 1. `replace`
     * updates the URL without adding a history entry.
     */
    const update = useCallback(
      (patch: Partial<F>, { replace = false } = {}) =>
        setParams(
          (current) => serialize({ ...parse(current), page: 1, ...patch }),
          { replace },
        ),
      [setParams],
    );

    const reset = useCallback(
      () => setParams((current) => keepOnReset(current)),
      [setParams],
    );

    return { filters, update, reset };
  }

  return { toUrl, useFilters };
}

export const { toUrl: alertsUrl, useFilters: useAlertFilters } =
  createUrlFilters({
    path: paths.alerts,
    parse: parseAlertFilters,
    serialize: serializeAlertFilters,
  });

export const { toUrl: logsUrl, useFilters: useLogFilters } = createUrlFilters({
  path: paths.logs,
  parse: parseLogFilters,
  serialize: serializeLogFilters,
  // The side filters are cleared, but not the search text.
  keepOnReset: (params) => {
    const q = params.get("q");
    return q ? new URLSearchParams({ q }) : new URLSearchParams();
  },
});
