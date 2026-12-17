import { QueryClient } from "@tanstack/react-query";
import {
  ApiError,
  RequestTimeoutError,
  ResponseFormatError,
} from "@/api/client";

/**
 * Client errors (4xx) and responses in the wrong format won't succeed on
 * retry, and a backend that has just taken 15 seconds won't answer faster:
 * retrying would only delay the error message. Polling queries try again at
 * their next interval anyway.
 */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500) {
    return false;
  }
  if (error instanceof RequestTimeoutError) return false;
  if (error instanceof ResponseFormatError) return false;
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
