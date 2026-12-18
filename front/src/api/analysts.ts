import { useQuery } from "@tanstack/react-query";
import { api } from "./client";
import { queryKeys } from "./queryKeys";
import type { Analyst } from "./types";

export function useAnalysts() {
  return useQuery({
    queryKey: queryKeys.analysts,
    queryFn: ({ signal }) => api.get<Analyst[]>("/analysts", undefined, signal),
    staleTime: 5 * 60_000,
  });
}
