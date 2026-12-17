import { useQuery } from "@tanstack/react-query";
import { api } from "./client";
import { queryKeys } from "./queryKeys";
import { systemStatusSchema } from "./types";

/** Platform health, shown in the status bar and on the notifications badge. */
export function useSystemStatus() {
  return useQuery({
    queryKey: queryKeys.system.status,
    queryFn: ({ signal }) =>
      api.get("/system/status", systemStatusSchema, undefined, signal),
    refetchInterval: 15_000,
  });
}
