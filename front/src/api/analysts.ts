import { useQuery } from "@tanstack/react-query";
import { z } from "zod/mini";
import { api } from "./client";
import { queryKeys } from "./queryKeys";
import { analystSchema } from "./types";

export function useAnalysts() {
  return useQuery({
    queryKey: queryKeys.analysts,
    queryFn: ({ signal }) =>
      api.get("/analysts", z.array(analystSchema), undefined, signal),
    staleTime: 5 * 60_000,
  });
}
