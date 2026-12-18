/**
 * Thin wrapper around fetch, and the one place that handles the base URL, JSON,
 * cookies and errors. Every call goes to `${VITE_API_BASE_URL}/…` (`/api` by
 * default), which MSW answers in development or the Vite proxy forwards to the
 * backend.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "/api";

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

interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  query?: QueryParams;
  body?: unknown;
  signal?: AbortSignal;
}

function messageFrom(body: unknown): string | undefined {
  if (body && typeof body === "object" && "message" in body) {
    const { message } = body as { message: unknown };
    if (typeof message === "string" && message) return message;
  }
  return undefined;
}

export async function request<T>(
  path: string,
  { method = "GET", query, body, signal }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = {
    Accept: "application/json",
    // CSRF protection: a form on another site can send the session cookie, but
    // not a custom header. The backend must reject state-changing requests that
    // lack it, with SameSite=Lax or Strict on the cookie as a second line of
    // defense.
    "X-Requested-With": "XMLHttpRequest",
  };
  if (body !== undefined) headers["Content-Type"] = "application/json";

  const response = await fetch(buildUrl(path, query), {
    method,
    headers,
    signal,
    // Sends the httpOnly session cookie set by the backend; no token is ever
    // stored in JavaScript.
    credentials: "include",
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  if (!response.ok) {
    const payload: unknown = await response.json().catch(() => undefined);
    throw new ApiError(
      response.status,
      messageFrom(payload) ?? `La requête a échoué (HTTP ${response.status}).`,
      payload,
    );
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

export const api = {
  get: <T>(path: string, query?: QueryParams, signal?: AbortSignal) =>
    request<T>(path, { query, signal }),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "POST", body }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: "PATCH", body }),
};

/** User-facing message for any error thrown by the API layer. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof TypeError) {
    return "Le serveur est injoignable. Vérifiez votre connexion puis réessayez.";
  }
  return "Une erreur inattendue est survenue.";
}
