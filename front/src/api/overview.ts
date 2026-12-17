import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api } from "./client";
import { queryKeys } from "./queryKeys";
import { overviewSchema, type TimeRange } from "./types";

export function useOverview(range: TimeRange) {
  return useQuery({
    queryKey: queryKeys.overview.detail(range),
    queryFn: ({ signal }) =>
      api.get("/overview", overviewSchema, { range }, signal),
    placeholderData: keepPreviousData,
    refetchInterval: 30_000,
  });
}
