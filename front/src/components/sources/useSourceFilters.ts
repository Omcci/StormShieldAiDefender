import { useDeferredValue, useMemo, useState } from "react";
import type { Source, SourceKind, SourceStatus } from "@/api/types";
import { getSourceTransportLabel } from "@/domain/sources";
import { normalize } from "@/utils/text";

export type SourceStatusFilter = SourceStatus | "all";

export interface SourceFilters {
  status: SourceStatusFilter;
  kind: SourceKind | undefined;
  search: string;
}

/** Number of sources per state, plus the total under "all". */
export function countSourcesByStatus(sources: readonly Source[]) {
  const counts: Record<SourceStatusFilter, number> = {
    all: 0,
    connected: 0,
    error: 0,
    disabled: 0,
  };
  for (const source of sources) {
    counts.all += 1;
    counts[source.status] += 1;
  }
  return counts;
}

/** The search matches the name, id or transport, ignoring case and accents. */
export function filterSources(
  sources: readonly Source[],
  { status, kind, search }: SourceFilters,
) {
  const term = normalize(search.trim());
  return sources.filter(
    (source) =>
      (status === "all" || source.status === status) &&
      (!kind || source.kind === kind) &&
      (!term ||
        normalize(
          `${source.name} ${source.id} ${getSourceTransportLabel(source.transport)}`,
        ).includes(term)),
  );
}

/**
 * Filters of the sources screen, kept in component state: the list is small
 * and fully loaded, so filtering happens here rather than on the server.
 */
export function useSourceFilters(sources: readonly Source[] | undefined) {
  const [status, setStatus] = useState<SourceStatusFilter>("all");
  const [kind, setKind] = useState<SourceKind>();
  const [search, setSearch] = useState("");
  // Keeps typing responsive while the grid re-renders.
  const deferredSearch = useDeferredValue(search);

  const counts = useMemo(() => countSourcesByStatus(sources ?? []), [sources]);
  const visible = useMemo(
    () =>
      filterSources(sources ?? [], { status, kind, search: deferredSearch }),
    [sources, status, kind, deferredSearch],
  );

  return {
    status,
    setStatus,
    kind,
    setKind,
    search,
    setSearch,
    counts,
    visible,
  };
}
