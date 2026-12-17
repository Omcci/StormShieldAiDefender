/** Per-test overrides of the mocked API (reset after each test in setup.ts). */
import { delay, http, type HttpResponseResolver } from "msw";
import { error, route } from "@/mocks/handlers/utils";
import { server } from "@/mocks/server";

type Method = "get" | "post" | "patch" | "put" | "delete";

/** Answers one API route (path without the API base) with `resolver`. */
export function mockApi(
  method: Method,
  path: string,
  resolver: HttpResponseResolver,
) {
  server.use(http[method](route(path), resolver));
}

/**
 * Makes one API route fail the way the backend does: `{ message }` with a
 * status.
 */
export function failApi(
  method: Method,
  path: string,
  {
    status = 503,
    message = "Service indisponible.",
    delayMs,
  }: { status?: number; message?: string; delayMs?: number } = {},
) {
  mockApi(method, path, async () => {
    if (delayMs) await delay(delayMs);
    return error(status, message);
  });
}
