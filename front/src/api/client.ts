/**
 * Thin wrapper around fetch, and the one place that handles the base URL, JSON,
 * cookies and errors. Every call goes to `${VITE_API_BASE_URL}/…` (`/api` by
 * default), which MSW answers in development or the Vite proxy forwards to the
 * backend.
 */

import { z } from "zod/mini";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

/**
 * Longest wait for a response. Without a limit, a request the backend never
 * answers (stalled server, dropped VPN) stays pending forever, and TanStack
 * Query does not start the next poll while one is in flight.
 */
export const REQUEST_TIMEOUT_MS = 15_000;

type QueryValue = string | number | boolean | null | undefined;
export type QueryParams = Record<string, QueryValue | readonly QueryValue[]>;

/** Error thrown for any non-2xx response. */
export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(status: number, message: string, body?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

/** Error thrown when the backend does not answer within the time limit. */
export class RequestTimeoutError extends Error {
  constructor() {
    super("The request timed out.");
    this.name = "RequestTimeoutError";
  }
}

/**
 * Error thrown when a response does not match the schema of its endpoint
 * (see types.ts): the backend and the frontend disagree on the contract.
 */
export class ResponseFormatError extends Error {
  constructor(path: string, details: string) {
    super(`Unexpected response from ${path}:\n${details}`);
    this.name = "ResponseFormatError";
  }
}

/**
 * Builds an absolute URL, since some fetch implementations (Node's, in tests)
 * reject relative ones. Null and undefined values are skipped, and arrays
 * become repeated keys:
 * `{ level: ["error", "info"] }` gives `?level=error&level=info`.
 */
export function buildUrl(path: string, query?: QueryParams): URL {
  const url = new URL(`${API_BASE_URL}${path}`, window.location.origin);
  for (const [key, raw] of Object.entries(query ?? {})) {
    const values = Array.isArray(raw) ? raw : [raw];
    for (const value of values) {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    }
  }
  return url;
}

interface RequestOptions<S extends z.ZodMiniType> {
  /** Shape of the response body; the response is checked against it. */
  schema: S;
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  query?: QueryParams;
  body?: unknown;
  /** Cancels the request (TanStack Query passes one to every query). */
  signal?: AbortSignal;
  /** Time limit in milliseconds, REQUEST_TIMEOUT_MS by default. */
  timeoutMs?: number;
}

function messageFrom(body: unknown): string | undefined {
  if (body && typeof body === "object" && "message" in body) {
    const { message } = body;
    if (typeof message === "string" && message) return message;
  }
  return undefined;
}

export async function request<S extends z.ZodMiniType>(
  path: string,
  {
    schema,
    method = "GET",
    query,
    body,
    signal,
    timeoutMs = REQUEST_TIMEOUT_MS,
  }: RequestOptions<S>,
): Promise<z.infer<S>> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    // CSRF protection: a form on another site can send the session cookie, but
    // not a custom header. The backend must reject state-changing requests that
    // lack it, with SameSite=Lax or Strict on the cookie as a second line of
    // defense.
    "X-Requested-With": "XMLHttpRequest",
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const timeout = AbortSignal.timeout(timeoutMs);
  try {
    const response = await fetch(buildUrl(path, query), {
      method,
      headers,
      signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
      // Sends the httpOnly session cookie set by the backend; no token is ever
      // stored in JavaScript.
      credentials: "include",
      body: body === undefined ? undefined : JSON.stringify(body),
    });

    // Read as text first: a 200 or 204 may come with an empty body.
    const text = await response.text();
    const payload: unknown = text ? parseJson(text) : undefined;
    if (!response.ok) {
      throw new ApiError(
        response.status,
        messageFrom(payload) ??
          `La requête a échoué (HTTP ${response.status}).`,
        payload,
      );
    }
    const result = schema.safeParse(payload);
    if (!result.success) {
      const formatError = new ResponseFormatError(
        path,
        z.prettifyError(result.error),
      );
      // The user only sees a generic message; the details (which field, at
      // which path) are for whoever wires up the backend.
      if (import.meta.env.DEV) console.error(formatError);
      throw formatError;
    }
    return result.data;
  } catch (error) {
    // Only the time limit becomes a timeout error: an abort from the caller
    // (a query that is no longer needed) stays an AbortError.
    if (timeout.aborted && !signal?.aborted) throw new RequestTimeoutError();
    throw error;
  }
}

/** Parses JSON, or returns undefined (an HTML error page from a proxy). */
function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}

/** Shorthands for each method; `schema` describes the expected response. */
export const api = {
  get: <S extends z.ZodMiniType>(
    path: string,
    schema: S,
    query?: QueryParams,
    signal?: AbortSignal,
  ) => request(path, { schema, query, signal }),
  post: <S extends z.ZodMiniType>(
    path: string,
    schema: S,
    body?: unknown,
    options?: { timeoutMs?: number },
  ) => request(path, { schema, method: "POST", body, ...options }),
  patch: <S extends z.ZodMiniType>(path: string, schema: S, body?: unknown) =>
    request(path, { schema, method: "PATCH", body }),
};

/** User-facing message for any error thrown by the API layer. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof RequestTimeoutError) {
    return "Le serveur met trop de temps à répondre. Réessayez dans un instant.";
  }
  if (error instanceof ResponseFormatError) {
    return "Le serveur a renvoyé une réponse dans un format inattendu. Si le problème persiste, contactez l'équipe plateforme.";
  }
  if (error instanceof TypeError) {
    return "Le serveur est injoignable. Vérifiez votre connexion puis réessayez.";
  }
  return "Une erreur inattendue est survenue.";
}
