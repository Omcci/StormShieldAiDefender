import {
  keepPreviousData,
  skipToken,
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { z } from "zod/mini";
import { api } from "./client";
import { mutationKeys, queryKeys } from "./queryKeys";
import { aiModelSchema, modelHistorySchema, type HistoryRange } from "./types";

export function useModels() {
  return useQuery({
    queryKey: queryKeys.models.list,
    queryFn: ({ signal }) =>
      api.get("/models", z.array(aiModelSchema), undefined, signal),
    // Poll often while a model is training, rarely otherwise.
    refetchInterval: (query) =>
      query.state.data?.some((model) => model.status === "training")
        ? 4_000
        : 60_000,
  });
}

export function useModelHistory(
  modelId: string | undefined,
  range: HistoryRange,
) {
  return useQuery({
    queryKey: queryKeys.models.history(modelId, range),
    queryFn: modelId
      ? ({ signal }) =>
          api.get(
            `/models/${encodeURIComponent(modelId)}/history`,
            modelHistorySchema,
            { range },
            signal,
          )
      : skipToken,
    placeholderData: keepPreviousData,
    staleTime: 5 * 60_000,
  });
}

export function useRetrainModel() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: mutationKeys.retrainModel,
    mutationFn: (modelId: string) =>
      api.post(`/models/${encodeURIComponent(modelId)}/retrain`, aiModelSchema),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: queryKeys.models.all }),
  });
}

/** Ids of the models whose retraining request is in flight. */
export function usePendingRetrains(): string[] {
  return useMutationState({
    filters: { mutationKey: mutationKeys.retrainModel, status: "pending" },
    select: (mutation) => mutation.state.variables as string,
  });
}
