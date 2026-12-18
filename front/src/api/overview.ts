import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "./client";
import { queryKeys } from "./queryKeys";
import type { Overview, TimeRange } from "./types";

export function useOverview(range: TimeRange) {
  return useQuery({
    queryKey: queryKeys.overview.detail(range),
    queryFn: ({ signal }) => api.get<Overview>("/overview", { range }, signal),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
}
