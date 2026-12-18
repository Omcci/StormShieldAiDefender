import type { ReactNode } from "react";
import type { UseQueryResult } from "@tanstack/react-query";
import { QueryError } from "./QueryError";

interface QueryStateProps {
  query: Pick<UseQueryResult, "data" | "isError" | "error" | "refetch">;
  /** Pads the error for cards without body padding, such as tables. */
  inset?: boolean;
  children: ReactNode;
}

/**
 * Error handling shared by every screen. A failed first load replaces the
 * content with the error; a failed refresh keeps the last data on screen
 * under a warning, so an analyst never loses what they were looking at.
 */
export function QueryState({
  query,
  inset = false,
  children,
}: QueryStateProps) {
  const { data, isError, error, refetch } = query;
  return (
    <>
      {isError && (
        <div className={inset ? "p-4" : "mb-4"}>
          <QueryError
            error={error}
            stale={data !== undefined}
            onRetry={() => void refetch()}
          />
        </div>
      )}
      {(data !== undefined || !isError) && children}
    </>
  );
}
