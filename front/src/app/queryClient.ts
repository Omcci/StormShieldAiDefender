import { QueryClient } from "@tanstack/react-query";
import { ApiError } from "@/api/client";

/**
 * Client errors (4xx) won't succeed on retry; retrying would only delay the
 * error message.
 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false;
  }
  return failureCount < 2;
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 15_000,
        retry: shouldRetry,
      },
      mutations: {
        retry: false,
      },
    },
  });
}
