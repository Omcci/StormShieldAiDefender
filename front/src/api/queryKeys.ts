import type { AlertQuery, HistoryRange, LogQuery, TimeRange } from "./types";

/**
 * Query-key factories (TanStack Query). Keys are hierarchical so a whole
 * domain can be invalidated at once, e.g. `queryKeys.alerts.all`.
 */
export const queryKeys = {
  alerts: {
    all: ["alerts"] as const,
    lists: ["alerts", "list"] as const,
    list: (query: AlertQuery) => ["alerts", "list", query] as const,
    types: ["alerts", "types"] as const,
  },
  analysts: ["analysts"] as const,
  overview: {
    all: ["overview"] as const,
    detail: (range: TimeRange) => ["overview", range] as const,
  },
  logs: {
    all: ["logs"] as const,
    list: (query: LogQuery) => ["logs", "list", query] as const,
  },
  models: {
    all: ["models"] as const,
    list: ["models", "list"] as const,
    history: (modelId: string | undefined, range: HistoryRange) =>
      ["models", "history", modelId, range] as const,
  },
  sources: {
    all: ["sources"] as const,
    list: ["sources", "list"] as const,
  },
  system: {
    status: ["system", "status"] as const,
  },
};

/**
 * Mutation keys, so pending mutations can be observed from anywhere with
 * `useIsMutating` or `useMutationState` (for example, one spinner per source
 * being toggled).
 */
export const mutationKeys = {
  updateAlerts: ["alerts", "update"] as const,
  toggleSource: ["sources", "toggle"] as const,
  retrainModel: ["models", "retrain"] as const,
};
