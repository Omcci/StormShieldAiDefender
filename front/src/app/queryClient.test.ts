import {
  ApiError,
  RequestTimeoutError,
  ResponseFormatError,
} from "@/api/client";
import { createQueryClient } from "./queryClient";

/** The production retry policy of queries. */
const retry = createQueryClient().getDefaultOptions().queries?.retry as (
  failureCount: number,
  error: unknown,
) => boolean;

describe("query retry policy", () => {
  it("retries server and network errors twice", () => {
    const serverError = new ApiError(503, "Service indisponible.");
    expect(retry(0, serverError)).toBe(true);
    expect(retry(1, serverError)).toBe(true);
    expect(retry(2, serverError)).toBe(false);
    expect(retry(0, new TypeError("Failed to fetch"))).toBe(true);
  });

  it("does not retry client errors, timeouts or malformed responses", () => {
    expect(retry(0, new ApiError(404, "Introuvable."))).toBe(false);
    expect(retry(0, new ApiError(401, "Session expirée."))).toBe(false);
    expect(retry(0, new RequestTimeoutError())).toBe(false);
    expect(retry(0, new ResponseFormatError("/alerts", "✖ items"))).toBe(false);
  });
});
