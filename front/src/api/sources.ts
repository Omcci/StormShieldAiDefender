import {
  useMutation,
  useMutationState,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { z } from "zod/mini";
import { api } from "./client";
import { mutationKeys, queryKeys } from "./queryKeys";
import { sourceSchema, type NewSource, type Source } from "./types";

/**
 * @param live Polls every 15 s. Turn it off when only the list is needed, such
 * as for a filter.
 */
export function useSources({ live = true } = {}) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: queryKeys.sources.list,
    queryFn: ({ signal }) =>
      api.get("/sources", z.array(sourceSchema), undefined, signal),
    // Polling pauses while a toggle is pending, because a poll answered before
    // the PATCH would flip the switch back. It resumes with the refetch that
    // follows the last toggle.
    refetchInterval: () =>
      live &&
      queryClient.isMutating({ mutationKey: mutationKeys.toggleSource }) === 0
        ? 15_000
        : false,
  });
}

function useInvalidateSourceViews() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: queryKeys.sources.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.overview.all }),
      queryClient.invalidateQueries({ queryKey: queryKeys.system.status }),
    ]);
}

interface SourceToggle {
  id: string;
  enabled: boolean;
}

/**
 * Turns collection on or off for a source, updating the list optimistically.
 * Toggles can overlap: a failed one rolls back only its own source, and the
 * list is refetched once the last one settles (refetching earlier would undo
 * the others).
 */
export function useToggleSource() {
  const queryClient = useQueryClient();
  const invalidate = useInvalidateSourceViews();
  return useMutation({
    mutationKey: mutationKeys.toggleSource,
    mutationFn: ({ id, enabled }: SourceToggle) =>
      api.patch(`/sources/${encodeURIComponent(id)}`, sourceSchema, {
        enabled,
      }),
    onMutate: async ({ id, enabled }) => {
      await queryClient.cancelQueries({ queryKey: queryKeys.sources.list });
      const previous = queryClient
        .getQueryData<Source[]>(queryKeys.sources.list)
        ?.find((source) => source.id === id);
      queryClient.setQueryData<Source[]>(queryKeys.sources.list, (sources) =>
        sources?.map((source) =>
          source.id === id
            ? {
                ...source,
                status: enabled ? "connected" : "disabled",
                eventsPerSecond: enabled ? source.eventsPerSecond : 0,
              }
            : source,
        ),
      );
      return { previous };
    },
    onError: (_error, { id }, context) => {
      const previous = context?.previous;
      if (!previous) return;
      queryClient.setQueryData<Source[]>(queryKeys.sources.list, (sources) =>
        sources?.map((source) => (source.id === id ? previous : source)),
      );
    },
    onSettled: () => {
      // Inside onSettled, this mutation still counts as pending.
      const pending = queryClient.isMutating({
        mutationKey: mutationKeys.toggleSource,
      });
      return pending <= 1 ? invalidate() : undefined;
    },
  });
}

/** Ids of the sources whose toggle is in flight. */
export function usePendingSourceToggles(): string[] {
  return useMutationState({
    filters: { mutationKey: mutationKeys.toggleSource, status: "pending" },
    select: (mutation) => (mutation.state.variables as SourceToggle).id,
  });
}

export function useCreateSource() {
  const invalidate = useInvalidateSourceViews();
  return useMutation({
    mutationFn: (source: NewSource) =>
      api.post("/sources", sourceSchema, source),
    onSuccess: invalidate,
  });
}
